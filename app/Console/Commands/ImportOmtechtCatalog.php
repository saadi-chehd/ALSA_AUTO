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
        {--restore-images : Preview missing images for existing OMTECHT source rows; combine with --execute to restore files only}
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
        if ($this->option('restore-images')) {
            return $this->handleImageRestore((string) $this->argument('workbook'));
        }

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

    private function handleImageRestore(string $workbookPath): int
    {
        try {
            $report = $this->buildImageRestorePreflight($workbookPath);
        } catch (Throwable $exception) {
            $this->error($exception->getMessage());

            return self::FAILURE;
        }

        $this->displayImageRestoreReport($report);
        if (! $this->writeReport($report)) {
            return self::FAILURE;
        }
        if ($report['errors'] !== []) {
            $this->error('Image restoration preflight found blocking errors. No images were written.');

            return self::FAILURE;
        }
        if (! $this->option('execute')) {
            $this->info('Dry run only. No product records or images were changed.');

            return self::SUCCESS;
        }

        try {
            $writeResult = $this->importer->restoreImages($workbookPath, $report['images_that_would_be_restored']);
        } catch (Throwable $exception) {
            $this->error('Image restoration stopped: '.$exception->getMessage());

            return self::FAILURE;
        }

        $result = [
            'restored' => $writeResult['restored'],
            'skipped' => $writeResult['skipped'] + array_sum($report['skipped_counts']),
            'missing' => $writeResult['missing'] + array_sum($report['missing_counts']),
        ];
        $report['restoration_result'] = $result;
        if (! $this->writeReport($report)) {
            return self::FAILURE;
        }
        $this->info("Image restoration complete. Restored {$result['restored']}; skipped {$result['skipped']}; missing {$result['missing']}.");

        return self::SUCCESS;
    }

    /** @return array<string, mixed> */
    private function buildImageRestorePreflight(string $workbookPath): array
    {
        if (! Schema::hasColumns('products', ['slug', 'brand', 'image'])) {
            throw new RuntimeException('The existing products table is missing slug, brand, or image. No schema changes were made.');
        }

        $parsed = $this->reader->read($workbookPath);
        $errors = $parsed['errors'];
        $expectedWorksheets = ['Table 1', 'Table 2', 'Table 3', 'Table 4', 'Table 5'];
        if ($parsed['worksheets'] !== $expectedWorksheets) {
            $errors[] = 'Expected worksheets Table 1 through Table 5 in order; found '.implode(', ', $parsed['worksheets']).'.';
        }

        $imagesByRow = [];
        $mappedImages = 0;
        $decorationCount = 0;
        $flaggedImages = [];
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
            if (isset($imagesByRow[$rowKey])) {
                $errors[] = "Multiple embedded images map to {$image['sheet']} Excel row {$image['excel_row']}.";

                continue;
            }
            $imagesByRow[$rowKey] = $image;
            $mappedImages++;
            if ($image['flagged_mapping']) {
                $flaggedImages[] = [
                    'worksheet' => $image['sheet'],
                    'excel_row' => $image['excel_row'],
                    'image_id' => $image['id'],
                    'mapping_note' => $image['mapping_note'],
                ];
            }
        }

        $sourceSlugs = array_column($parsed['rows'], 'slug');
        $productGroups = $sourceSlugs === []
            ? collect()
            : Product::query()->whereIn('slug', $sourceSlugs)->get()->groupBy('slug');
        $rows = [];
        $rowsToRestore = [];
        $skipped = ['already_present' => 0, 'product_missing' => 0];
        $missing = ['source_image' => 0, 'product_image_path' => 0];
        $disk = Storage::disk('public');

        foreach ($parsed['rows'] as $sourceRow) {
            $identity = $this->rowIdentity($sourceRow['sheet'], $sourceRow['excel_row']);
            $image = $imagesByRow[$identity] ?? null;
            $products = $productGroups->get($sourceRow['slug'], collect());
            $product = $products->first();
            $rowErrors = [];
            $status = 'product_missing';
            $imagePath = $product?->image;

            if ($products->count() > 1) {
                $rowErrors[] = 'More than one product record uses this source-row key.';
                $status = 'error';
            } elseif ($product && strtolower(trim((string) $product->brand)) !== 'omtecht') {
                $rowErrors[] = "Stable source key is used by a non-OMTECHT product (ID {$product->id}).";
                $status = 'error';
            } elseif (! $product) {
                $skipped['product_missing']++;
            } elseif (! $image) {
                $missing['source_image']++;
                $status = 'missing_source_image';
            } elseif (! is_string($imagePath) || trim($imagePath) === '') {
                $missing['product_image_path']++;
                $status = 'missing_product_image_path';
            } elseif (! str_starts_with($imagePath, 'products/omtecht/') || str_contains($imagePath, '\\') || in_array('..', explode('/', $imagePath), true)) {
                $rowErrors[] = "Existing image path is outside the OMTECHT public storage directory: {$imagePath}";
                $status = 'error';
            } elseif ($disk->exists($imagePath)) {
                $skipped['already_present']++;
                $status = 'already_present';
            } else {
                $status = 'would_restore';
            }

            $reportRow = [
                'worksheet' => $sourceRow['sheet'],
                'excel_row' => $sourceRow['excel_row'],
                'catalogue_number' => $sourceRow['catalogue_number'],
                'source_row_key' => $sourceRow['slug'],
                'ref_ikam' => $sourceRow['part_number'],
                'schema_image_id' => $image['id'] ?? null,
                'image_sha256' => $image['sha256'] ?? null,
                'image_storage_path' => $imagePath,
                'status' => $status,
                'errors' => $rowErrors,
            ];
            $rows[] = $reportRow;
            if ($status === 'would_restore') {
                $rowsToRestore[] = $reportRow;
            }
            foreach ($rowErrors as $rowError) {
                $errors[] = "{$sourceRow['sheet']} Excel row {$sourceRow['excel_row']} ({$sourceRow['part_number']}): {$rowError}";
            }
        }

        return [
            'mode' => 'restore_missing_images',
            'source_file' => basename($workbookPath),
            'source_path' => $workbookPath,
            'worksheet_count' => count($parsed['worksheets']),
            'total_source_rows' => count($parsed['rows']),
            'product_rows_with_exact_source_key' => count($parsed['rows']) - $skipped['product_missing'],
            'images_extracted_in_memory' => count($parsed['images']),
            'images_mapped_to_source_rows' => $mappedImages,
            'decorative_images_ignored' => $decorationCount,
            'images_that_would_be_restored' => $rowsToRestore,
            'would_restore_count' => count($rowsToRestore),
            'skipped_counts' => $skipped,
            'missing_counts' => $missing,
            'flagged_image_mappings' => $flaggedImages,
            'rows' => $rows,
            'errors' => array_values(array_unique($errors)),
        ];
    }

    /** @param array<string, mixed> $report */
    private function displayImageRestoreReport(array $report): void
    {
        $this->newLine();
        $this->info('OMTECHT missing-image restoration preflight');
        $this->line("Source rows: {$report['total_source_rows']}");
        $this->line("Images mapped to source rows: {$report['images_mapped_to_source_rows']}");
        $this->line("Images that would be restored: {$report['would_restore_count']}");
        $this->line('Skipped because the product is absent: '.$report['skipped_counts']['product_missing']);
        $this->line('Skipped because the image already exists: '.$report['skipped_counts']['already_present']);
        $this->line('Missing source images: '.$report['missing_counts']['source_image']);
        $this->line('Missing product image paths: '.$report['missing_counts']['product_image_path']);
        $this->line('Blocking errors: '.count($report['errors']));

        foreach ($report['flagged_image_mappings'] as $mapping) {
            $this->warn("Approved flagged mapping {$mapping['worksheet']} row {$mapping['excel_row']}: {$mapping['image_id']} — {$mapping['mapping_note']}");
        }
        foreach ($report['errors'] as $error) {
            $this->error($error);
        }
        if ($report['images_that_would_be_restored'] !== []) {
            $this->table(
                ['Sheet', 'Excel row', 'REF-OMTECHT', 'SCHEMA image', 'Existing image path'],
                array_map(fn (array $row): array => [
                    $row['worksheet'], $row['excel_row'], $row['ref_ikam'], $row['schema_image_id'], $row['image_storage_path'],
                ], $report['images_that_would_be_restored'])
            );
        }
    }

    /** @param array<string, mixed> $report */
    private function writeReport(array $report): bool
    {
        $reportPath = $this->option('report');
        if (! is_string($reportPath) || $reportPath === '') {
            return true;
        }
        if (! is_dir(dirname($reportPath)) || file_put_contents(
            $reportPath,
            json_encode($report, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR)
        ) === false) {
            $this->error("Could not write report to {$reportPath}.");

            return false;
        }
        $this->line("Report written to {$reportPath}");

        return true;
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
                $rowErrors[] = 'Required REF-OMTECHT or Désignation is blank.';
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
        $this->line('Duplicate REF-OMTECHT values: '.count($report['duplicate_ref_ikam_rows']));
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
                ['Sheet', 'Excel row', 'N°', 'REF-OMTECHT', 'SCHEMA image', 'REF GDB', 'REF OEM'],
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
