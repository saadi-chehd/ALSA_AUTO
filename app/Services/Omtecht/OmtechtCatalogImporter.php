<?php

namespace App\Services\Omtecht;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;

class OmtechtCatalogImporter
{
    public function __construct(private readonly OmtechtWorkbookReader $reader) {}

    /**
     * Create missing products from preflight-approved source rows.
     *
     * @param  list<array<string, mixed>>  $rowsToCreate
     * @return array{created: int, skipped: int}
     */
    public function import(string $workbookPath, array $rowsToCreate): array
    {
        $parsed = $this->reader->read($workbookPath);
        $imageByRow = [];
        foreach ($parsed['images'] as $image) {
            if (is_int($image['excel_row']) && ! $image['is_decoration']) {
                $imageByRow[$this->rowIdentity($image['sheet'], $image['excel_row'])] = $image;
            }
        }

        $sourceRows = collect($parsed['rows'])->keyBy(
            fn (array $row): string => $this->rowIdentity($row['sheet'], $row['excel_row'])
        );
        $category = Category::query()
            ->whereRaw('LOWER(TRIM(name)) = ?', ['freinage'])
            ->firstOrFail();
        $writtenImagePaths = [];
        $created = 0;
        $skipped = 0;

        try {
            DB::transaction(function () use ($rowsToCreate, $imageByRow, $sourceRows, $category, &$writtenImagePaths, &$created, &$skipped): void {
                foreach ($rowsToCreate as $reportRow) {
                    $identity = $this->rowIdentity($reportRow['worksheet'], $reportRow['excel_row']);
                    $sourceRow = $sourceRows->get($identity);
                    $image = $imageByRow[$identity] ?? null;
                    if (! $sourceRow || ! $image) {
                        throw new RuntimeException("Source row or image disappeared for {$identity}.");
                    }

                    $existingProduct = Product::query()->where('slug', $sourceRow['slug'])->first();
                    if ($existingProduct) {
                        if (strtolower(trim((string) $existingProduct->brand)) !== 'omtecht') {
                            throw new RuntimeException("Stable source key {$sourceRow['slug']} was claimed by another brand after preflight.");
                        }

                        $skipped++;

                        continue;
                    }

                    $imagePath = $this->imageStoragePath($sourceRow, $image);
                    $disk = Storage::disk('public');
                    if ($disk->exists($imagePath)) {
                        $currentHash = hash('sha256', $disk->get($imagePath));
                        if (! hash_equals($image['sha256'], $currentHash)) {
                            throw new RuntimeException("Image path contains different content: {$imagePath}");
                        }
                    } else {
                        if (! $disk->put($imagePath, $image['data'])) {
                            throw new RuntimeException("Could not store image {$imagePath}.");
                        }
                        $writtenImagePaths[] = $imagePath;
                    }

                    Product::query()->create([
                        'name' => $sourceRow['name'],
                        'slug' => $sourceRow['slug'],
                        'brand' => 'omtecht',
                        'part_number' => $sourceRow['part_number'],
                        'ref_gdb' => $sourceRow['ref_gdb'],
                        'ref_oem' => $sourceRow['ref_oem'],
                        'category' => $category->name,
                        'category_id' => $category->id,
                        'image' => $imagePath,
                        'is_active' => true,
                    ]);
                    $created++;
                }
            });
        } catch (Throwable $exception) {
            foreach ($writtenImagePaths as $path) {
                Storage::disk('public')->delete($path);
            }

            throw $exception;
        }

        return ['created' => $created, 'skipped' => $skipped];
    }

    /** @param array<string, mixed> $sourceRow @param array<string, mixed> $image */
    public function imageStoragePath(array $sourceRow, array $image): string
    {
        return sprintf(
            'products/omtecht/catalogue-leger/table-%d-row-%03d-%s.%s',
            $sourceRow['worksheet_index'],
            $sourceRow['excel_row'],
            str_replace('_', '-', $image['id']),
            strtolower($image['extension'])
        );
    }

    private function rowIdentity(string $worksheet, int $excelRow): string
    {
        return $worksheet.'#'.$excelRow;
    }
}
