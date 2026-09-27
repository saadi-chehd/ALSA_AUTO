<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Admin\ProductController;
use App\Models\Product;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    $dbProducts = Product::where('is_active', true)
        ->with('categoryRelation')
        ->latest()
        ->get()
        ->map(function ($product) {
            $category = $product->category;

            if (empty($category) && $product->categoryRelation) {
                $category = $product->categoryRelation->slug
                    ?? $product->categoryRelation->name;
            }

            return [
                'id' => $product->id,
                'product' => $product->name,
                'brand' => $product->brand,
                'category' => $category ?? '',
                'image' => $product->image_url,
                'description' => $product->description,
                'part_number' => $product->part_number,
            ];
        });

    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
        'dbProducts' => $dbProducts,
    ]);
});

Route::get('/dashboard', function () {
    if (auth()->user()->is_admin) {
        return redirect()->route('admin.dashboard');
    }

    return view('dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});
// ------------------------------------------------------------------ //
//  Admin Routes — protected by auth + admin middleware
// ------------------------------------------------------------------ //

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'admin'])
    ->group(function () {
        // Dashboard
        Route::get('/', [\App\Http\Controllers\Admin\DashboardController::class, 'index'])->name('dashboard');

        // Products
        Route::resource('products', \App\Http\Controllers\Admin\ProductController::class);

        // Categories
        Route::resource('categories', \App\Http\Controllers\Admin\CategoryController::class);
    });

require __DIR__.'/auth.php';
