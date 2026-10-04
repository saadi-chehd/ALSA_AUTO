<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use App\Services\Omtecht\OmtechtCatalogImporter;
use App\Services\Omtecht\OmtechtWorkbookReader;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

function approvedOmtechtWorkbookPath(): string
{
    return (string) getenv('OMTECHT_TEST_WORKBOOK');
}

function createOmtechtTestCategory(): Category
{
    return Category::query()->create(['name' => 'Freinage', 'slug' => 'freinage']);
}

function runOmtechtPreflightAndReadReport(string $workbookPath): array
{
    $reportPath = tempnam(sys_get_temp_dir(), 'omtecht-preflight-');
    if ($reportPath === false) {
        throw new RuntimeException('Could not create a temporary preflight report path.');
    }

    try {
        test()->artisan('app:import-omtecht-catalog', [
            'workbook' => $workbookPath,
            '--report' => $reportPath,
        ])->assertExitCode(0);

        $report = json_decode((string) file_get_contents($reportPath), true, flags: JSON_THROW_ON_ERROR);

        return $report;
    } finally {
        if (is_file($reportPath)) {
            unlink($reportPath);
        }
    }
}

function sourceImageById(array $images, string $imageId): array
{
    foreach ($images as $image) {
        if ($image['id'] === $imageId) {
            return $image;
        }
    }

    throw new RuntimeException("Image {$imageId} was not extracted.");
}

it('extracts and maps every image in the approved workbook, including known anomalies', function () {
    $workbookPath = approvedOmtechtWorkbookPath();
    if (! is_file($workbookPath)) {
        $this->markTestSkipped('Set OMTECHT_TEST_WORKBOOK to run the real-workbook integration test.');
    }

    $parsed = app(OmtechtWorkbookReader::class)->read($workbookPath);

    expect($parsed['worksheets'])->toBe(['Table 1', 'Table 2', 'Table 3', 'Table 4', 'Table 5'])
        ->and($parsed['rows'])->toHaveCount(224)
        ->and($parsed['images'])->toHaveCount(225)
        ->and($parsed['errors'])->toBe([]);

    $productImages = collect($parsed['images'])->filter(fn (array $image): bool => ! $image['is_decoration']);
    expect($productImages)->toHaveCount(224)
        ->and(collect($parsed['images'])->where('is_decoration', true))->toHaveCount(1);

    foreach ($parsed['images'] as $image) {
        expect(getimagesizefromstring($image['data']))->not->toBeFalse();
    }

    $duplicateRows = collect($parsed['rows'])
        ->where('part_number', 'OMT-3446')
        ->keyBy('excel_row');
    expect($duplicateRows->keys()->all())->toBe([66, 67])
        ->and($duplicateRows[66]['name'])->toBe('P/F AV KONGOO AM (1997-2006)-TOYOTA ESCAPE-206-XSARA 2006 -306')
        ->and($duplicateRows[67]['name'])->toBe('P/F AV PEUGEOT 206 NM ESS');

    $mappedImages = $productImages->keyBy(fn (array $image): string => $image['sheet'].'#'.$image['excel_row']);
    expect($mappedImages['Table 1#66']['id'])->toBe('table_1_object_062')
        ->and($mappedImages['Table 1#67']['id'])->toBe('table_1_object_063')
        ->and($mappedImages['Table 5#16']['id'])->toBe('table_5_object_014')
        ->and($mappedImages['Table 5#17']['id'])->toBe('table_5_object_001')
        ->and($mappedImages['Table 5#17']['flagged_mapping'])->toBeTrue()
        ->and($mappedImages['Table 5#18']['id'])->toBe('table_5_object_015');

    expect($mappedImages['Table 5#17']['anchor']['type'])->toBe('absoluteAnchor')
        ->and($mappedImages['Table 5#17']['anchor']['x_emu'])->toBe(1067282)
        ->and($mappedImages['Table 5#17']['anchor']['y_emu'])->toBe(6100673);

    expect(collect($parsed['rows'])->whereNull('ref_gdb'))->toHaveCount(19)
        ->and(collect($parsed['rows'])->whereNull('ref_oem'))->toHaveCount(60)
        ->and(collect($parsed['rows'])->where('name', 'SARL ALSA AUTO IMP')->pluck('part_number')->all())
        ->toBe(['IK-4361', 'IK-4703', 'IK-5868', 'IK-7046']);
});

it('preflights and imports only into the isolated test database, then skips source rows on rerun and supports Admin edits', function () {
    $workbookPath = approvedOmtechtWorkbookPath();
    if (! is_file($workbookPath)) {
        $this->markTestSkipped('Set OMTECHT_TEST_WORKBOOK to run the real-workbook integration test.');
    }

    expect(DB::connection()->getDriverName())->toBe('sqlite');
    Storage::fake('public');
    $category = createOmtechtTestCategory();
    $legacyImages = [];
    $legacyProducts = [];

    for ($index = 1; $index <= 24; $index++) {
        $brand = match ($index) {
            1, 2 => 'omtecht',
            3 => 'atek',
            4 => 'sm-motorenteile',
            default => 'mgp-india',
        };
        $image = $index === 1
            ? 'products/omtecht/legacy-existing-image.jpg'
            : "images/products/legacy/product-{$index}.jpg";
        if ($index === 1) {
            Storage::disk('public')->put($image, 'preserve this pre-existing product image');
        }

        $product = Product::query()->create([
            'name' => "Existing product {$index}",
            'slug' => "legacy-product-{$index}",
            'brand' => $brand,
            'part_number' => null,
            'category' => $category->name,
            'category_id' => $category->id,
            'image' => $image,
            'is_active' => true,
        ]);
        $legacyProducts[$product->id] = $product->only([
            'id', 'name', 'slug', 'brand', 'part_number', 'category', 'category_id', 'image', 'is_active',
        ]);
        $legacyImages[$product->id] = $image;
    }

    $report = runOmtechtPreflightAndReadReport($workbookPath);
    expect($report['total_rows'])->toBe(224)
        ->and($report['rows_that_would_be_created'])->toBe(224)
        ->and($report['existing_product_count_before_import'])->toBe(24)
        ->and($report['existing_omtecht_product_count_before_import'])->toBe(2)
        ->and($report['errors'])->toBe([])
        ->and($report['missing_values'])->toBe(['ref_gdb' => 19, 'ref_oem' => 60]);

    $duplicateRefs = $report['duplicate_ref_ikam_rows']['OMT-3446'];
    expect($duplicateRefs)->toHaveCount(2)
        ->and($duplicateRefs[0]['schema_image_id'])->toBe('table_1_object_062')
        ->and($duplicateRefs[1]['schema_image_id'])->toBe('table_1_object_063');

    $sourceRows = $report['products_that_would_be_created'];
    $importer = app(OmtechtCatalogImporter::class);
    $firstRun = $importer->import($workbookPath, $sourceRows);

    expect($firstRun)->toBe(['created' => 224, 'skipped' => 0])
        ->and(Product::query()->count())->toBe(248)
        ->and(Product::query()->where('brand', 'omtecht')->count())->toBe(226);

    $importedProducts = Product::query()->whereIn('slug', array_column($sourceRows, 'source_row_key'))->get();
    expect($importedProducts)->toHaveCount(224)
        ->and($importedProducts->pluck('slug')->unique())->toHaveCount(224)
        ->and($importedProducts->pluck('image')->unique())->toHaveCount(224);

    foreach ($importedProducts as $product) {
        expect($product->brand)->toBe('omtecht')
            ->and($product->category)->toBe('Freinage')
            ->and($product->category_id)->toBe($category->id)
            ->and($product->is_active)->toBeTrue()
            ->and($product->categoryRelation->name)->toBe('Freinage');
        Storage::disk('public')->assertExists($product->image);
    }

    expect($importedProducts->whereNull('ref_gdb'))->toHaveCount(19)
        ->and($importedProducts->whereNull('ref_oem'))->toHaveCount(60)
        ->and($importedProducts->where('name', 'SARL ALSA AUTO IMP')->pluck('part_number')->sort()->values()->all())
        ->toBe(['IK-4361', 'IK-4703', 'IK-5868', 'IK-7046']);

    $duplicateProducts = Product::query()->where('part_number', 'OMT-3446')->orderBy('slug')->get();
    expect($duplicateProducts)->toHaveCount(2)
        ->and($duplicateProducts[0]->slug)->toBe('omtecht-catalogue-leger-table-1-row-066')
        ->and($duplicateProducts[1]->slug)->toBe('omtecht-catalogue-leger-table-1-row-067')
        ->and($duplicateProducts[0]->ref_gdb)->toBe('1321')
        ->and($duplicateProducts[0]->ref_oem)->toBe('86 71 014 265')
        ->and($duplicateProducts[1]->ref_gdb)->toBe('1500')
        ->and($duplicateProducts[1]->ref_oem)->toBe('E 172 131');

    $ik8625 = Product::query()->where('slug', 'omtecht-catalogue-leger-table-5-row-017')->firstOrFail();
    expect($ik8625->part_number)->toBe('IK-8625')
        ->and($ik8625->image)->toContain('table-5-object-001');

    $sameBinaryFirst = Product::query()->where('slug', 'omtecht-catalogue-leger-table-1-row-031')->firstOrFail();
    $sameBinarySecond = Product::query()->where('slug', 'omtecht-catalogue-leger-table-1-row-089')->firstOrFail();
    expect($sameBinaryFirst->image)->not->toBe($sameBinarySecond->image)
        ->and(Storage::disk('public')->get($sameBinaryFirst->image))
        ->toBe(Storage::disk('public')->get($sameBinarySecond->image));

    $secondRun = $importer->import($workbookPath, $sourceRows);
    expect($secondRun)->toBe(['created' => 0, 'skipped' => 224]);
    $secondPreflight = runOmtechtPreflightAndReadReport($workbookPath);
    expect($secondPreflight['rows_that_would_be_created'])->toBe(0)
        ->and($secondPreflight['rows_already_imported'])->toBe(224);

    foreach ($legacyProducts as $id => $legacyProduct) {
        expect(Product::query()->findOrFail($id)->only(array_keys($legacyProduct)))->toBe($legacyProduct)
            ->and(Product::query()->findOrFail($id)->image)->toBe($legacyImages[$id]);
    }
    expect(Storage::disk('public')->get('products/omtecht/legacy-existing-image.jpg'))
        ->toBe('preserve this pre-existing product image');

    $admin = User::factory()->create(['is_admin' => true]);
    $editableProduct = $duplicateProducts[0]->fresh();
    $sourceSlug = $editableProduct->slug;
    $sourceImage = $editableProduct->image;

    $this->actingAs($admin)
        ->put(route('admin.products.update', $editableProduct), [
            'brand' => 'omtecht',
            'name' => 'Désignation modifiée dans Admin',
            'part_number' => $editableProduct->part_number,
            'ref_gdb' => $editableProduct->ref_gdb,
            'ref_oem' => $editableProduct->ref_oem,
            'category_id' => $category->id,
            'is_active' => '1',
        ])
        ->assertRedirect(route('admin.products.index'));

    expect($editableProduct->fresh()->name)->toBe('Désignation modifiée dans Admin')
        ->and($editableProduct->fresh()->slug)->toBe($sourceSlug)
        ->and($editableProduct->fresh()->image)->toBe($sourceImage);
    Storage::disk('public')->assertExists($sourceImage);
})->group('omtecht-import');

it('refuses to overwrite a conflicting product image or claim a foreign-brand source key', function () {
    $workbookPath = approvedOmtechtWorkbookPath();
    if (! is_file($workbookPath)) {
        $this->markTestSkipped('Set OMTECHT_TEST_WORKBOOK to run the real-workbook integration test.');
    }

    expect(DB::connection()->getDriverName())->toBe('sqlite');
    Storage::fake('public');
    $category = createOmtechtTestCategory();
    $reader = app(OmtechtWorkbookReader::class);
    $parsed = $reader->read($workbookPath);
    $sourceRow = collect($parsed['rows'])->firstWhere('slug', 'omtecht-catalogue-leger-table-1-row-005');
    $sourceImage = collect($parsed['images'])->first(fn (array $image): bool => $image['sheet'] === 'Table 1' && $image['excel_row'] === 5);
    $importer = app(OmtechtCatalogImporter::class);
    $rowDescriptor = [[
        'worksheet' => 'Table 1',
        'excel_row' => 5,
        'source_row_key' => $sourceRow['slug'],
    ]];
    $targetImagePath = $importer->imageStoragePath($sourceRow, $sourceImage);
    Storage::disk('public')->put($targetImagePath, 'do not overwrite');

    expect(fn () => $importer->import($workbookPath, $rowDescriptor))
        ->toThrow(RuntimeException::class, 'Image path contains different content');
    expect(Product::query()->count())->toBe(0)
        ->and(Storage::disk('public')->get($targetImagePath))->toBe('do not overwrite');

    Storage::disk('public')->delete($targetImagePath);
    $foreignBrandProduct = Product::query()->create([
        'name' => 'Unrelated ATEK product',
        'slug' => $sourceRow['slug'],
        'brand' => 'atek',
        'category' => $category->name,
        'category_id' => $category->id,
        'image' => 'images/products/atek/unrelated.jpg',
        'is_active' => true,
    ]);

    expect(fn () => $importer->import($workbookPath, $rowDescriptor))
        ->toThrow(RuntimeException::class, 'claimed by another brand');
    expect(Product::query()->count())->toBe(1)
        ->and($foreignBrandProduct->fresh()->name)->toBe('Unrelated ATEK product')
        ->and($foreignBrandProduct->fresh()->image)->toBe('images/products/atek/unrelated.jpg')
        ->and(Storage::disk('public')->missing($targetImagePath))->toBeTrue();
})->group('omtecht-import');
