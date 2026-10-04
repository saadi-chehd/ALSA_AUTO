<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

class CatalogueController extends Controller
{
    /** Display the home page with catalogue entry counts only. */
    public function home()
    {
        return Inertia::render('Welcome', [
            'canLogin' => Route::has('login'),
            'laravelVersion' => app()->version(),
            'phpVersion' => PHP_VERSION,
            'brands' => config('catalogue.brands'),
            'brandCounts' => $this->brandCounts(),
            'totalProductCount' => Product::query()->where('is_active', true)->count(),
        ]);
    }

    /** Display the complete catalogue, optionally filtered to one brand. */
    public function index(Request $request, ?string $brand = null)
    {
        $brands = config('catalogue.brands');
        if ($brand !== null && ! array_key_exists($brand, $brands)) {
            abort(404);
        }

        $query = Product::query()
            ->where('is_active', true)
            ->with('categoryRelation');

        if ($brand !== null) {
            $query->whereRaw('LOWER(TRIM(brand)) = ?', [$brand]);
        }

        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $query->where(function ($products) use ($search): void {
                $products->where('name', 'like', "%{$search}%")
                    ->orWhere('part_number', 'like', "%{$search}%")
                    ->orWhere('ref_gdb', 'like', "%{$search}%")
                    ->orWhere('ref_oem', 'like', "%{$search}%")
                    ->orWhere('brand', 'like', "%{$search}%");
            });
        }

        $categoryId = $request->integer('category_id');
        if ($categoryId > 0) {
            $query->where('category_id', $categoryId);
        }

        $products = $query->latest('id')->paginate(12)->withQueryString();
        $products->through(fn (Product $product): array => [
            'id' => $product->id,
            'slug' => $product->slug,
            'name' => $product->name,
            'brand' => strtolower(trim((string) $product->brand)),
            'brandName' => $brands[strtolower(trim((string) $product->brand))]['name'] ?? $product->brand,
            'category' => $product->categoryRelation?->name ?? $product->category ?? '',
            'image' => $product->image_url,
            'part_number' => $product->part_number,
            'ref_gdb' => $product->ref_gdb,
            'ref_oem' => $product->ref_oem,
            'description' => $product->description,
        ]);

        $categories = Category::query()
            ->whereHas('products', function ($products) use ($brand): void {
                $products->where('is_active', true);
                if ($brand !== null) {
                    $products->whereRaw('LOWER(TRIM(brand)) = ?', [$brand]);
                }
            })
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Catalogue/Index', [
            'products' => $products,
            'brands' => $brands,
            'brandCounts' => $this->brandCounts(),
            'totalProductCount' => Product::query()->where('is_active', true)->count(),
            'selectedBrand' => $brand,
            'selectedBrandInfo' => $brand === null ? null : $brands[$brand],
            'selectedBrandCount' => $brand === null ? null : ($this->brandCounts()[$brand] ?? 0),
            'categories' => $categories,
            'filters' => [
                'search' => $search,
                'category_id' => $categoryId > 0 ? (string) $categoryId : '',
            ],
        ]);
    }

    /** Display the existing product details in the public catalogue. */
    public function show(string $slug)
    {
        $product = Product::query()
            ->where('is_active', true)
            ->where('slug', $slug)
            ->with('categoryRelation')
            ->firstOrFail();

        $brands = config('catalogue.brands');
        $brandKey = strtolower(trim((string) $product->brand));

        return Inertia::render('Catalogue/Show', [
            'product' => [
                'slug' => $product->slug,
                'name' => $product->name,
                'brand' => $brandKey,
                'brandName' => $brands[$brandKey]['name'] ?? $product->brand,
                'category' => $product->categoryRelation?->name ?? $product->category ?? '',
                'image' => $product->image_url,
                'part_number' => $product->part_number,
                'ref_gdb' => $product->ref_gdb,
                'ref_oem' => $product->ref_oem,
                'description' => $product->description,
            ],
        ]);
    }

    /** @return array<string, int> */
    private function brandCounts(): array
    {
        $counts = [];
        foreach (array_keys(config('catalogue.brands')) as $brand) {
            $counts[$brand] = Product::query()
                ->where('is_active', true)
                ->whereRaw('LOWER(TRIM(brand)) = ?', [$brand])
                ->count();
        }

        return $counts;
    }
}
