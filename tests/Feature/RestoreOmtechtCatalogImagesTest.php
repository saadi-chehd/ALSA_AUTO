<?php

use App\Models\Product;
use App\Services\Omtecht\OmtechtWorkbookReader;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

function omtechtRestoreWorkbookPath(): string
{
    return '/tmp/omtecht-restoration-test.xlsx';
}

function fakeOmtechtRestorationWorkbook(): array
{
    $rows = [];
    $images = [];
    for ($index = 1; $index <= 223; $index++) {
        $excelRow = $index + 4;
        $slug = sprintf('omtecht-catalogue-leger-table-1-row-%03d', $excelRow);
        $rows[] = [
            'sheet' => 'Table 1',
            'worksheet_index' => 1,
            'excel_row' => $excelRow,
            'catalogue_number' => (string) $index,
            'part_number' => in_array($index, [62, 63], true) ? 'OMT-3446' : "TEST-{$index}",
            'name' => "Test designation {$index}",
            'ref_gdb' => null,
            'ref_oem' => null,
            'slug' => $slug,
        ];
        $imageId = sprintf('table_1_object_%03d', $index);
        $imageData = "test image bytes for {$slug}";
        $images[] = [
            'id' => $imageId,
            'sheet' => 'Table 1',
            'excel_row' => $excelRow,
            'sha256' => hash('sha256', $imageData),
            'data' => $imageData,
            'flagged_mapping' => false,
            'mapping_note' => null,
            'is_decoration' => false,
        ];
    }

    $ik8625Slug = 'omtecht-catalogue-leger-table-5-row-017';
    $ik8625Bytes = 'approved IK-8625 SCHEMA image bytes';
    $rows[] = [
        'sheet' => 'Table 5',
        'worksheet_index' => 5,
        'excel_row' => 17,
        'catalogue_number' => '224',
        'part_number' => 'IK-8625',
        'name' => 'Approved IK-8625 designation',
        'ref_gdb' => null,
        'ref_oem' => null,
        'slug' => $ik8625Slug,
    ];
    $images[] = [
        'id' => 'table_5_object_001',
        'sheet' => 'Table 5',
        'excel_row' => 17,
        'sha256' => hash('sha256', $ik8625Bytes),
        'data' => $ik8625Bytes,
        'flagged_mapping' => true,
        'mapping_note' => 'Approved absolute-position image mapping for IK-8625',
        'is_decoration' => false,
    ];
    $images[] = [
        'id' => 'table_5_logo',
        'sheet' => 'Table 5',
        'excel_row' => null,
        'sha256' => hash('sha256', 'logo bytes'),
        'data' => 'logo bytes',
        'flagged_mapping' => false,
        'mapping_note' => null,
        'is_decoration' => true,
    ];

    return ['worksheets' => ['Table 1', 'Table 2', 'Table 3', 'Table 4', 'Table 5'], 'rows' => $rows, 'images' => $images, 'errors' => []];
}

function installFakeOmtechtRestorationWorkbook(): array
{
    $parsed = fakeOmtechtRestorationWorkbook();
    $reader = Mockery::mock(OmtechtWorkbookReader::class);
    $reader->shouldReceive('read')->with(omtechtRestoreWorkbookPath())->andReturn($parsed);
    app()->instance(OmtechtWorkbookReader::class, $reader);

    return $parsed;
}

function runOmtechtRestoreCommand(string $workbookPath, bool $execute = false): array
{
    $reportPath = tempnam(sys_get_temp_dir(), 'omtecht-image-restore-');
    if ($reportPath === false) {
        throw new RuntimeException('Could not create a temporary image restoration report path.');
    }

    try {
        $command = test()->artisan('app:import-omtecht-catalog', [
            'workbook' => $workbookPath,
            '--restore-images' => true,
            '--execute' => $execute,
            '--report' => $reportPath,
        ]);
        $command->assertExitCode(0)->run();
        $reportContents = (string) file_get_contents($reportPath);
        if ($reportContents === '') {
            throw new RuntimeException('The restoration command wrote an empty report.');
        }
        $report = json_decode($reportContents, true, flags: JSON_THROW_ON_ERROR);

        return [$report, $command];
    } finally {
        if (is_file($reportPath)) {
            unlink($reportPath);
        }
    }
}

function makeImportedOmtechtProduct(string $slug, string $partNumber, string $imagePath): Product
{
    return Product::query()->create([
        'name' => "Existing designation for {$partNumber}",
        'slug' => $slug,
        'brand' => 'omtecht',
        'part_number' => $partNumber,
        'ref_gdb' => null,
        'ref_oem' => 'existing-oem-value',
        'category' => 'Freinage',
        'category_id' => null,
        'description' => 'Existing product description',
        'image' => $imagePath,
        'price' => '12.50',
        'stock' => 7,
        'is_active' => true,
    ]);
}

it('dry-runs and restores only the approved IK-8625 image at its existing product path', function () {
    $workbookPath = omtechtRestoreWorkbookPath();
    $parsed = installFakeOmtechtRestorationWorkbook();

    expect(DB::connection()->getDriverName())->toBe('sqlite');
    Storage::fake('public');
    $imagePath = 'products/omtecht/existing/ik-8625-schema.png';
    $product = makeImportedOmtechtProduct(
        'omtecht-catalogue-leger-table-5-row-017',
        'IK-8625',
        $imagePath
    );
    $originalProductAttributes = $product->fresh()->getAttributes();

    [$dryRunReport] = runOmtechtRestoreCommand($workbookPath);
    expect($dryRunReport['mode'])->toBe('restore_missing_images')
        ->and($dryRunReport['total_source_rows'])->toBe(224)
        ->and($dryRunReport['would_restore_count'])->toBe(1)
        ->and($dryRunReport['skipped_counts'])->toBe(['already_present' => 0, 'product_missing' => 223])
        ->and($dryRunReport['missing_counts'])->toBe(['source_image' => 0, 'product_image_path' => 0])
        ->and($dryRunReport['images_that_would_be_restored'][0]['source_row_key'])
        ->toBe('omtecht-catalogue-leger-table-5-row-017')
        ->and($dryRunReport['images_that_would_be_restored'][0]['schema_image_id'])
        ->toBe('table_5_object_001')
        ->and($dryRunReport['images_that_would_be_restored'][0]['image_storage_path'])
        ->toBe($imagePath)
        ->and($dryRunReport['flagged_image_mappings'][0]['image_id'])->toBe('table_5_object_001')
        ->and(Storage::disk('public')->missing($imagePath))->toBeTrue()
        ->and(Product::query()->count())->toBe(1)
        ->and($product->fresh()->getAttributes())->toBe($originalProductAttributes);

    [$restoreReport] = runOmtechtRestoreCommand($workbookPath, execute: true);
    $ik8625Image = collect($parsed['images'])->first(
        fn (array $image): bool => $image['sheet'] === 'Table 5' && $image['excel_row'] === 17
    );

    expect($restoreReport['restoration_result'])->toBe(['restored' => 1, 'skipped' => 223, 'missing' => 0])
        ->and(Storage::disk('public')->get($imagePath))->toBe($ik8625Image['data'])
        ->and(hash('sha256', Storage::disk('public')->get($imagePath)))->toBe($ik8625Image['sha256'])
        ->and(Product::query()->count())->toBe(1)
        ->and($product->fresh()->getAttributes())->toBe($originalProductAttributes);
})->group('omtecht-image-restore');

it('uses distinct source-row keys for duplicate REF-IKAM products', function () {
    $workbookPath = omtechtRestoreWorkbookPath();
    $parsed = installFakeOmtechtRestorationWorkbook();
    expect(DB::connection()->getDriverName())->toBe('sqlite');
    Storage::fake('public');

    $row66 = makeImportedOmtechtProduct(
        'omtecht-catalogue-leger-table-1-row-066',
        'OMT-3446',
        'products/omtecht/existing/omt-3446-row-66.png'
    );
    $row67 = makeImportedOmtechtProduct(
        'omtecht-catalogue-leger-table-1-row-067',
        'OMT-3446',
        'products/omtecht/existing/omt-3446-row-67.png'
    );
    $attributesBefore = [$row66->fresh()->getAttributes(), $row67->fresh()->getAttributes()];

    [$report] = runOmtechtRestoreCommand($workbookPath, execute: true);

    $image66 = collect($parsed['images'])->first(fn (array $image): bool => $image['sheet'] === 'Table 1' && $image['excel_row'] === 66);
    $image67 = collect($parsed['images'])->first(fn (array $image): bool => $image['sheet'] === 'Table 1' && $image['excel_row'] === 67);
    expect($report['restoration_result'])->toBe(['restored' => 2, 'skipped' => 222, 'missing' => 0])
        ->and(Storage::disk('public')->get($row66->image))->toBe($image66['data'])
        ->and(Storage::disk('public')->get($row67->image))->toBe($image67['data'])
        ->and($row66->fresh()->getAttributes())->toBe($attributesBefore[0])
        ->and($row67->fresh()->getAttributes())->toBe($attributesBefore[1])
        ->and(Product::query()->where('part_number', 'OMT-3446')->count())->toBe(2);
})->group('omtecht-image-restore');

it('skips deleted products and never overwrites an image file that already exists', function () {
    $workbookPath = omtechtRestoreWorkbookPath();
    installFakeOmtechtRestorationWorkbook();

    expect(DB::connection()->getDriverName())->toBe('sqlite');
    Storage::fake('public');
    $imagePath = 'products/omtecht/existing/table-1-row-005.png';
    $product = makeImportedOmtechtProduct(
        'omtecht-catalogue-leger-table-1-row-005',
        'OMT-1807',
        $imagePath
    );
    $originalProductAttributes = $product->fresh()->getAttributes();
    Storage::disk('public')->put($imagePath, 'preserve these existing image bytes');

    [$report] = runOmtechtRestoreCommand($workbookPath, execute: true);

    expect($report['would_restore_count'])->toBe(0)
        ->and($report['skipped_counts'])->toBe(['already_present' => 1, 'product_missing' => 223])
        ->and($report['restoration_result'])->toBe(['restored' => 0, 'skipped' => 224, 'missing' => 0])
        ->and(Storage::disk('public')->get($imagePath))->toBe('preserve these existing image bytes')
        ->and(Product::query()->count())->toBe(1)
        ->and($product->fresh()->getAttributes())->toBe($originalProductAttributes);
})->group('omtecht-image-restore');

it('blocks all writes when an existing product image path is outside the OMTECHT directory', function () {
    $workbookPath = omtechtRestoreWorkbookPath();
    installFakeOmtechtRestorationWorkbook();

    expect(DB::connection()->getDriverName())->toBe('sqlite');
    Storage::fake('public');
    $restoreableImage = 'products/omtecht/existing/table-1-row-005.png';
    $invalidImage = 'images/products/unrelated/ik-8625.png';
    $restoreableProduct = makeImportedOmtechtProduct(
        'omtecht-catalogue-leger-table-1-row-005',
        'OMT-1807',
        $restoreableImage
    );
    $invalidPathProduct = makeImportedOmtechtProduct(
        'omtecht-catalogue-leger-table-5-row-017',
        'IK-8625',
        $invalidImage
    );
    $productsBefore = Product::query()->get()->map(fn (Product $product): array => $product->getAttributes())->all();

    $reportPath = tempnam(sys_get_temp_dir(), 'omtecht-image-restore-blocked-');
    if ($reportPath === false) {
        throw new RuntimeException('Could not create a temporary image restoration report path.');
    }
    try {
        test()->artisan('app:import-omtecht-catalog', [
            'workbook' => $workbookPath,
            '--restore-images' => true,
            '--execute' => true,
            '--report' => $reportPath,
        ])->assertExitCode(1)->run();
        $report = json_decode((string) file_get_contents($reportPath), true, flags: JSON_THROW_ON_ERROR);
    } finally {
        if (is_file($reportPath)) {
            unlink($reportPath);
        }
    }

    expect($report['errors'])->not->toBeEmpty()
        ->and(collect($report['rows'])->firstWhere('source_row_key', 'omtecht-catalogue-leger-table-5-row-017')['status'])
        ->toBe('error')
        ->and(Storage::disk('public')->missing($restoreableImage))->toBeTrue()
        ->and(Storage::disk('public')->missing($invalidImage))->toBeTrue()
        ->and(Product::query()->count())->toBe(2)
        ->and(Product::query()->get()->map(fn (Product $product): array => $product->getAttributes())->all())
        ->toBe($productsBefore)
        ->and($restoreableProduct->fresh()->image)->toBe($restoreableImage)
        ->and($invalidPathProduct->fresh()->image)->toBe($invalidImage);
})->group('omtecht-image-restore');
