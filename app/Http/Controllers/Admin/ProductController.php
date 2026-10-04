<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

class ProductController extends Controller
{
    /**
     * Display a listing of the products with search, filter and pagination.
     */
    public function index(Request $request)
    {
        $query = Product::with('categoryRelation')->latest();
        $brands = Product::query()
            ->whereNotNull('brand')
            ->whereRaw("TRIM(brand) != ''")
            ->selectRaw('TRIM(brand) as brand')
            ->distinct()
            ->orderBy('brand')
            ->pluck('brand');
        // Search by name, part number, or brand
        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('part_number', 'like', "%{$search}%")
                    ->orWhere('brand', 'like', "%{$search}%");
            });
        }
        if ($request->filled('brand')) {
            $brand = trim($request->input('brand'));

            $query->whereRaw('LOWER(TRIM(brand)) = ?', [strtolower($brand)]);
        }
        // Filter by category
        if ($categoryId = $request->input('category_id')) {
            $query->where('category_id', $categoryId);
        }

        // Filter by active status
        if ($request->filled('is_active')) {
            $query->where('is_active', (bool) $request->input('is_active'));
        }

        $products = $query->paginate(15)->withQueryString();
        $categories = Category::orderBy('name')->get();

        return view('admin.products.index', compact('products', 'categories', 'brands'));
    }

    /**
     * Show the form for creating a new product.
     */
    public function create()
    {
        $categories = Category::orderBy('name')->get();
        $brands = $this->brandOptions();

        return view('admin.products.create', compact('categories', 'brands'));
    }

    /**
     * Store a newly created product in storage.
     */
    public function store(StoreProductRequest $request)
    {
        $data = $request->validated();
        $this->syncCategoryValue($data);

        $newImagePath = null;
        if ($request->hasFile('image')) {
            $newImagePath = $this->storeProductImage($request);
            $data['image'] = $newImagePath;
        }

        $this->clearOmtechtReferencesForOtherBrands($data);

        // Auto-generate unique slug
        $data['slug'] = $this->generateSlug($data['name']);

        try {
            Product::create($data);
        } catch (Throwable $exception) {
            $this->deleteUploadedProductImage($newImagePath);
            throw $exception;
        }

        return redirect()
            ->route('admin.products.index')
            ->with('success', 'Produit ajouté avec succès.');
    }

    /**
     * Display the specified product.
     */
    public function show(Product $product)
    {
        $product->load('categoryRelation');

        return view('admin.products.show', compact('product'));
    }

    /**
     * Show the form for editing the specified product.
     */
    public function edit(Product $product)
    {
        $categories = Category::orderBy('name')->get();
        $brands = $this->brandOptions();

        return view('admin.products.edit', compact('product', 'categories', 'brands'));
    }

    /**
     * Update the specified product in storage.
     */
    public function update(UpdateProductRequest $request, Product $product)
    {
        $data = $request->validated();
        $this->syncCategoryValue($data);
        $this->clearOmtechtReferencesForOtherBrands($data);

        $oldImagePath = $product->image;
        $newImagePath = null;
        if ($request->hasFile('image')) {
            $newImagePath = $this->storeProductImage($request);
            $data['image'] = $newImagePath;
        }

        // Regenerate slug if name changed
        if (
            $product->name !== $data['name']
            && ! Str::startsWith($product->slug ?? '', 'omtecht-catalogue-leger-table-')
        ) {
            $data['slug'] = $this->generateSlug(
                $data['name'],
                $product->id
            );
        }

        try {
            $updated = $product->update($data);
        } catch (Throwable $exception) {
            $this->deleteUploadedProductImage($newImagePath, $product->id);
            throw $exception;
        }

        if (! $updated) {
            $this->deleteUploadedProductImage($newImagePath, $product->id);

            return back()
                ->withInput()
                ->withErrors(['product' => 'Le produit n’a pas pu être mis à jour.']);
        }

        if ($newImagePath && $oldImagePath !== $newImagePath) {
            $this->deleteUploadedProductImage($oldImagePath, $product->id);
        }

        return redirect()
            ->route('admin.products.index')
            ->with('success', 'Produit mis à jour avec succès.');
    }

    /**
     * Remove the specified product from storage.
     */
    public function destroy(Product $product)
    {
        $imagePath = $product->image;

        if ($product->delete()) {
            $this->deleteUploadedProductImage($imagePath);
        }

        return redirect()
            ->route('admin.products.index')
            ->with('success', 'Produit supprimé avec succès.');
    }

    /**
     * Generate a unique slug for a product.
     */
    private function generateSlug(string $name, ?int $excludeId = null): string
    {
        $base = Str::slug($name);
        $slug = $base;
        $i = 1;

        while (
            Product::where('slug', $slug)
                ->when(
                    $excludeId,
                    fn ($q) => $q->where('id', '!=', $excludeId)
                )
                ->exists()
        ) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }

    /**
     * Keep configured catalogue brands selectable even before they have products,
     * while retaining any legacy brand values already present in the database.
     *
     * @return array<string, string>
     */
    private function brandOptions(): array
    {
        $brands = [
            'omtecht' => 'OMTECHT',
            'sm-motorenteile' => 'SM MOTORENTEILE',
            'atek' => 'ATEK',
            'mgp-india' => 'MGP INDIA',
        ];

        $existingBrands = Product::query()
            ->whereNotNull('brand')
            ->whereRaw("TRIM(brand) != ''")
            ->selectRaw('TRIM(brand) as brand')
            ->distinct()
            ->orderBy('brand')
            ->pluck('brand');

        foreach ($existingBrands as $brand) {
            $key = strtolower($brand);
            $brands[$key] ??= $brand;
        }

        return $brands;
    }

    /** @param array<string, mixed> $data */
    private function clearOmtechtReferencesForOtherBrands(array &$data): void
    {
        if (strtolower(trim($data['brand'])) !== 'omtecht') {
            $data['ref_gdb'] = null;
            $data['ref_oem'] = null;
        }
    }

    /** @param array<string, mixed> $data */
    private function syncCategoryValue(array &$data): void
    {
        $category = Category::findOrFail($data['category_id']);
        $data['category'] = $category->name;
    }

    private function storeProductImage(StoreProductRequest|UpdateProductRequest $request): string
    {
        try {
            $path = $request->file('image')->store('products', 'public');
        } catch (Throwable) {
            $path = false;
        }

        if (! is_string($path) || ! Storage::disk('public')->exists($path)) {
            if (is_string($path)) {
                $this->deleteUploadedProductImage($path);
            }

            throw ValidationException::withMessages([
                'image' => 'L’image n’a pas pu être enregistrée. Réessayez avec un autre fichier.',
            ]);
        }

        return $path;
    }

    /**
     * Delete only product uploads stored in the managed public-disk products directory.
     * Static assets under public/images are deliberately left alone.
     */
    private function deleteUploadedProductImage(?string $path, ?int $exceptProductId = null): void
    {
        if (! $path || ! Str::startsWith($path, 'products/')) {
            return;
        }

        $stillInUse = Product::query()
            ->where('image', $path)
            ->when($exceptProductId, fn ($query) => $query->where('id', '!=', $exceptProductId))
            ->exists();

        if (! $stillInUse && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }
}
