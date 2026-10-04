<?php

namespace App\Console\Commands;

use App\Models\Category;
use App\Models\Product;
use App\Services\Omtecht\OmtechtCatalogImporter;
use App\Services\Omtecht\OmtechtWorkbookReader;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;

class ImportOmtechtCatalog extends Command
{
    protected $signature = 'app:import-omtecht-catalog
        {workbook : Path to the OMTECHT .xlsx workbook}
        {--execute : Persist new products and public-disk images; without this option the command only preflights}
        {--report= : Optional path for a JSON preflight/import report}';

    protected $description = 'Preflight or import the OMTECHT Excel catalogue into the existing products table';

    public function __construct(
        private readonly OmtechtWorkbookReader $reader,
        private readonly OmtechtCatalogImporter $importer
    ) {
        parent::__construct();
    }

    public function handle(): int
    {
        try {
            $report = $this->buildPreflight((string) $this->argument('workbook'));
        } catch (Throwable $exception) {
            $this->error($exception->getMessage());

            return self::FAILURE;
        }

        $this->displayReport($report);

        $reportPath = $this->option('report');
        if (is_string($reportPath) && $reportPath !== '') {
            if (! is_dir(dirname($reportPath)) || file_put_contents(
                $reportPath,
                json_encode($report, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR)
            ) === false) {
                $this->error("Could not write report to {$reportPath}.");

                return self::FAILURE;
            }

            $this->line("Report written to {$reportPath}");
        }

        if ($report['errors'] !== []) {
            $this->error('Preflight found blocking errors. No products or images were written.');

            return self::FAILURE;
        }

        if (! $this->option('execute')) {
            $this->info('Preflight only. No products or product images were written.');

            return self::SUCCESS;
        }

        try {
            $result = $this->createProducts($report);
        } catch (Throwable $exception) {
            $this->error('Import failed and the database transaction was rolled back: '.$exception->getMessage());

            return self::FAILURE;
        }

        $this->info("Import complete. Created {$result['created']} products; skipped {$result['skipped']} existing source rows.");

        return self::SUCCESS;
    }

    /** @return array<string, mixed> */
    private function buildPreflight(string $workbookPath): array
    {
        foreach (['products' => ['slug', 'part_number', 'name', 'brand', 'category', 'category_id', 'image', 'is_active', 'ref_gdb', 'ref_oem']] as $table => $columns) {
            if (! Schema::hasColumns($table, $columns)) {
                throw new RuntimeException("The existing {$table} table is missing required import columns. No schema changes were made.");
            }
        }

        $parsed = $this->reader->read($workbookPath);
        $errors = $parsed['errors'];
        $expectedWorksheets = ['Table 1', 'Table 2', 'Table 3', 'Table 4', 'Table 5'];
        if ($parsed['worksheets'] !== $expectedWorksheets) {
            $errors[] = 'Expected worksheets Table 1 through Table 5 in order; found '.implode(', ', $parsed['worksheets']).'.';
        }

        $category = Category::query()
            ->whereRaw('LOWER(TRIM(name)) = ?', ['freinage'])
            ->first();
        if (! $category) {
            $errors[] = 'The existing Freinage category was not found.';
        }

        $imageByRow = [];
        $mappedImages = 0;
        $flaggedImages = [];
        $decorationCount = 0;
        foreach ($parsed['images'] as $image) {
            if ($image['is_decoration']) {
                $decorationCount++;

                continue;
            }
            if (! is_int($image['excel_row'])) {
                $errors[] = "Embedded image {$image['id']} on {$image['sheet']} could not be mapped to a product row.";

                continue;
            }

            $rowKey = $this->rowIdentity($image['sheet'], $image['excel_row']);
            if (isset($imageByRow[$rowKey])) {
                $errors[] = "Multiple embedded images map to {$image['sheet']} Excel row {$image['excel_row']}.";

                continue;
            }

            $imageByRow[$rowKey] = $image;
            $mappedImages++;
            if ($image['flagged_mapping']) {
                $flaggedImages[] = [
                    'sheet' => $image['sheet'],
                    'excel_row' => $image['excel_row'],
                    'image_id' => $image['id'],
                    'mapping_note' => $image['mapping_note'],
                    'anchor' => $image['anchor'],
                ];
            }
        }

        $sourceSlugs = array_column($parsed['rows'], 'slug');
        $existingProducts = $sourceSlugs === []
            ? collect()
            : Product::query()->whereIn('slug', $sourceSlugs)->get()->keyBy('slug');
        $rows = [];
        $rowsToCreate = [];
        $rowsAlreadyImported = [];
        $missing = ['ref_gdb' => 0, 'ref_oem' => 0, 'image' => 0];
        $imageDisk = Storage::disk('public');

        foreach ($parsed['rows'] as $sourceRow) {
            $identity = $this->rowIdentity($sourceRow['sheet'], $sourceRow['excel_row']);
            $image = $imageByRow[$identity] ?? null;
            $rowErrors = [];
            if (trim($sourceRow['part_number']) === '' || trim($sourceRow['name']) === '') {
                $rowErrors[] = 'Required REF-IKAM or Désignation is blank.';
            }
            if (! $image) {
                $missing['image']++;
                $rowErrors[] = 'Missing mapped SCHEMA image.';
            }
            if ($sourceRow['ref_gdb'] === null) {
                $missing['ref_gdb']++;
            }
            if ($sourceRow['ref_oem'] === null) {
                $missing['ref_oem']++;
            }

            $imagePath = $image
                ? $this->importer->imageStoragePath($sourceRow, $image)
                : null;

            if ($image && ! in_array($image['extension'], ['jpg', 'jpeg', 'png'], true)) {
                $rowErrors[] = "Unsupported image extension: {$image['extension']}";
            }

            if ($imagePath && $imageDisk->exists($imagePath)) {
                $existingImageHash = hash('sha256', $imageDisk->get($imagePath));
                if (! hash_equals($image['sha256'], $existingImageHash)) {
                    $rowErrors[] = "Image path collision with different bytes: {$imagePath}";
                }
            }

            $existingProduct = $existingProducts->get($sourceRow['slug']);
            if ($existingProduct && strtolower(trim((string) $existingProduct->brand)) !== 'omtecht') {
                $rowErrors[] = "Stable source key is already used by a non-OMTECHT product (ID {$existingProduct->id}).";
            }

            $status = $rowErrors !== []
                ? 'error'
                : ($existingProduct ? 'already_imported' : 'would_create');

            $reportRow = [
                'worksheet' => $sourceRow['sheet'],
                'excel_row' => $sourceRow['excel_row'],
                'catalogue_number' => $sourceRow['catalogue_number'],
                'source_row_key' => $sourceRow['slug'],
                'ref_ikam' => $sourceRow['part_number'],
                'schema_image_id' => $image['id'] ?? null,
                'image_file' => $imagePath,
                'designation' => $sourceRow['name'],
                'ref_gdb' => $sourceRow['ref_gdb'],
                'ref_oem' => $sourceRow['ref_oem'],
                'category' => $category?->name,
                'brand_value' => 'omtecht',
                'active' => true,
                'image_sha256' => $image['sha256'] ?? null,
                'image_bytes_extracted_in_memory' => $image ? $image['bytes'] : 0,
                'flagged_image_mapping' => $image['flagged_mapping'] ?? false,
                'status' => $status,
                'errors' => $rowErrors,
                'existing_product_id' => $existingProduct?->id,
            ];
            $rows[] = $reportRow;

            if ($status === 'would_create') {
                $rowsToCreate[] = $reportRow;
            } elseif ($status === 'already_imported') {
                $rowsAlreadyImported[] = $reportRow;
            } else {
                foreach ($rowErrors as $rowError) {
                    $errors[] = "{$sourceRow['sheet']} Excel row {$sourceRow['excel_row']} ({$sourceRow['part_number']}): {$rowError}";
                }
            }
        }

        $duplicateReferences = [];
        foreach (collect($parsed['rows'])->groupBy(fn (array $row): string => strtoupper($row['part_number'])) as $reference => $referenceRows) {
            if ($referenceRows->count() > 1) {
                $duplicateReferences[$reference] = $referenceRows->map(fn (array $row): array => [
                    'worksheet' => $row['sheet'],
                    'excel_row' => $row['excel_row'],
                    'catalogue_number' => $row['catalogue_number'],
                    'schema_image_id' => $imageByRow[$this->rowIdentity($row['sheet'], $row['excel_row'])]['id'] ?? null,
                    'designation' => $row['name'],
                    'ref_gdb' => $row['ref_gdb'],
                    'ref_oem' => $row['ref_oem'],
                ])->values()->all();
            }
        }

        $suspiciousDescriptions = collect($parsed['rows'])
            ->filter(fn (array $row): bool => $row['name'] === 'SARL ALSA AUTO IMP')
            ->map(fn (array $row): array => [
                'worksheet' => $row['sheet'],
                'excel_row' => $row['excel_row'],
                'ref_ikam' => $row['part_number'],
                'designation' => $row['name'],
            ])->values()->all();

        return [
            'source_file' => basename($workbookPath),
            'source_path' => $workbookPath,
            'worksheet_count' => count($parsed['worksheets']),
            'worksheets' => $parsed['worksheets'],
            'total_rows' => count($parsed['rows']),
            'rows_that_would_be_created' => count($rowsToCreate),
            'rows_already_imported' => count($rowsAlreadyImported),
            'duplicate_ref_ikam_rows' => $duplicateReferences,
            'images_extracted_in_memory' => count($parsed['images']),
            'images_mapped_to_products' => $mappedImages,
            'unmapped_product_images' => count(array_filter($parsed['images'], fn (array $image): bool => ! $image['is_decoration'] && ! is_int($image['excel_row']))),
            'non_product_decorative_images_ignored' => $decorationCount,
            'product_rows_missing_image' => $missing['image'],
            'missing_values' => [
                'ref_gdb' => $missing['ref_gdb'],
                'ref_oem' => $missing['ref_oem'],
            ],
            'flagged_image_mappings' => $flaggedImages,
            'suspicious_designations_imported_verbatim' => $suspiciousDescriptions,
            'category' => $category?->name,
            'brand_storage_value' => 'omtecht',
            'brand_display_label' => 'OMTECHT',
            'existing_product_count_before_import' => Product::query()->count(),
            'existing_omtecht_product_count_before_import' => Product::query()->whereRaw('LOWER(TRIM(brand)) = ?', ['omtecht'])->count(),
            'rows' => $rows,
            'products_that_would_be_created' => $rowsToCreate,
            'errors' => array_values(array_unique($errors)),
        ];
    }

    /** @param array<string, mixed> $report */
    private function displayReport(array $report): void
    {
        $this->newLine();
        $this->info('OMTECHT catalogue preflight');
        $this->line("Worksheets: {$report['worksheet_count']} ({$report['total_rows']} product rows)");
        $this->line("Products that would be created: {$report['rows_that_would_be_created']}");
        $this->line("Already imported by source-row key: {$report['rows_already_imported']}");
        $this->line('Duplicate REF-IKAM values: '.count($report['duplicate_ref_ikam_rows']));
        $this->line("Embedded images extracted in memory: {$report['images_extracted_in_memory']}");
        $this->line("Images mapped to products: {$report['images_mapped_to_products']}");
        $this->line("Rows missing SCHEMA image: {$report['product_rows_missing_image']}");
        $this->line('Missing REF GDB: '.$report['missing_values']['ref_gdb']);
        $this->line('Missing REF OEM: '.$report['missing_values']['ref_oem']);
        $this->line('Flagged image mappings: '.count($report['flagged_image_mappings']));
        $this->line('Errors: '.count($report['errors']));

        if ($report['flagged_image_mappings'] !== []) {
            foreach ($report['flagged_image_mappings'] as $mapping) {
                $this->warn("Flagged {$mapping['sheet']} row {$mapping['excel_row']}: {$mapping['image_id']} — {$mapping['mapping_note']}");
            }
        }

        if ($report['errors'] !== []) {
            foreach ($report['errors'] as $error) {
                $this->error($error);
            }
        }

        if (! $this->option('execute') && $report['products_that_would_be_created'] !== []) {
            $this->table(
                ['Sheet', 'Excel row', 'N°', 'REF-IKAM', 'SCHEMA image', 'REF GDB', 'REF OEM'],
                array_map(fn (array $row): array => [
                    $row['worksheet'],
                    $row['excel_row'],
                    $row['catalogue_number'],
                    $row['ref_ikam'],
                    $row['schema_image_id'],
                    $row['ref_gdb'] ?? '',
                    $row['ref_oem'] ?? '',
                ], $report['products_that_would_be_created'])
            );
        }
    }

    /** @param array<string, mixed> $report */
    private function createProducts(array $report): array
    {
        if ($report['errors'] !== []) {
            throw new RuntimeException('Preflight errors prevent import.');
        }

        return $this->importer->import(
            $report['source_path'],
            $report['products_that_would_be_created']
        );
    }

    private function rowIdentity(string $worksheet, int $excelRow): string
    {
        return $worksheet.'#'.$excelRow;
    }
}
