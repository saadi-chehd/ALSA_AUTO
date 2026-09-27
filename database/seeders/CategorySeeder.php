<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'Freinage',
            'Pièces moteur',
            'Suspension',
            'Filtration',
            'Rétroviseurs',
            'Électrique',
            'Pièces d\'embrayage',
        ];

        foreach ($categories as $category) {
            Category::firstOrCreate(['name' => $category]);
        }
    }
}
