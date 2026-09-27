<?php

namespace App\Console\Commands;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class ImportCatalog extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:import-catalog';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Import the public/images/products/catalog.json into the database';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $jsonPath = public_path('images/products/catalog.json');

        if (!File::exists($jsonPath)) {
            $this->error("File catalog.json not found at: {$jsonPath}");
            return;
        }

        $json = File::get($jsonPath);
        $data = json_decode($json, true);

        if (!$data) {
            $this->error("Invalid JSON data in catalog.json");
            return;
        }

        $this->info("Importing " . count($data) . " products...");

        $imported = 0;
        $skipped = 0;

        foreach ($data as $item) {
            // Category setup
            $categoryName = $item['category'] ?? 'Uncategorized';
            $category = Category::firstOrCreate([
                'name' => $categoryName
            ], [
                'slug' => Str::slug($categoryName)
            ]);

            // For idempotency, try to identify by image path and name
            $name = $item['product'];
            $imagePath = $item['image'];
            // Normalize path by stripping initial slash
            if (str_starts_with($imagePath, '/')) {
                $imagePath = substr($imagePath, 1);
            }

            $exists = Product::where('name', $name)
                ->where('image', $imagePath)
                ->exists();

            if ($exists) {
                $skipped++;
                continue;
            }

            $slug = Str::slug($name);
            // Ensure unique slug
            $originalSlug = $slug;
            $counter = 1;
            while (Product::where('slug', $slug)->exists()) {
                $slug = $originalSlug . '-' . $counter++;
            }

            Product::create([
                'name' => $name,
                'slug' => $slug,
                'brand' => $item['brand'],
                'category' => $categoryName, // the legacy text column
                'category_id' => $category->id, // the new relationship column
                'image' => $imagePath,
                'price' => 0,
                'stock' => 10, // give some arbitrary default stock
                'is_active' => true,
            ]);

            $imported++;
        }

        $this->info("Done! Imported: {$imported} | Skipped: {$skipped}");
    }
}
