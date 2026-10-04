<?php

use App\Models\Category;
use App\Models\Product;

function makePublicCatalogueProduct(array $attributes = []): Product
{
    $category = Category::query()->firstOrCreate(
        ['name' => 'Freinage'],
        ['slug' => 'freinage']
    );

    return Product::query()->create(array_merge([
        'name' => 'Plaquette de frein avant',
        'brand' => 'omtecht',
        'part_number' => 'IK-1000',
        'ref_gdb' => '1000',
        'ref_oem' => 'OEM-1000',
        'category' => $category->name,
        'category_id' => $category->id,
        'image' => 'products/omtecht/test.jpg',
        'is_active' => true,
    ], $attributes));
}

it('renders the homepage with live catalogue counts and without product records', function () {
    makePublicCatalogueProduct();
    makePublicCatalogueProduct(['brand' => 'omtecht', 'slug' => 'inactive-omtecht', 'is_active' => false]);
    makePublicCatalogueProduct(['brand' => 'atek', 'slug' => 'atek-product']);

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Welcome')
            ->where('totalProductCount', 2)
            ->where('brandCounts.omtecht', 1)
            ->where('brandCounts.atek', 1)
            ->missing('dbProducts'));
});

it('serves the searchable paginated catalogue and the supported brand routes', function () {
    for ($index = 1; $index <= 13; $index++) {
        makePublicCatalogueProduct([
            'name' => "OMTECHT pad {$index}",
            'slug' => "omtecht-pad-{$index}",
            'part_number' => "IK-10{$index}",
        ]);
    }
    foreach (['sm-motorenteile', 'atek', 'mgp-india'] as $brand) {
        makePublicCatalogueProduct(['brand' => $brand, 'slug' => "{$brand}-item"]);
    }

    $this->get('/catalogue')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Catalogue/Index')
            ->where('products.total', 16)
            ->where('products.per_page', 12)
            ->where('totalProductCount', 16));

    $this->get('/catalogue?page=2')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('products.current_page', 2)
            ->has('products.data', 4));

    $this->get('/catalogue/omtecht')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Catalogue/Index')
            ->where('selectedBrand', 'omtecht')
            ->where('selectedBrandCount', 13)
            ->where('products.total', 13));

    $this->get('/catalogue/sm-motorenteile')->assertOk();
    $this->get('/catalogue/atek')->assertOk();
    $this->get('/catalogue/mgp-india')->assertOk();
    $this->get('/catalogue/unknown-brand')->assertNotFound();
});

it('filters by search and category while keeping catalogue pagination', function () {
    $first = makePublicCatalogueProduct([
        'name' => 'Toyota Corolla front brake pad',
        'slug' => 'toyota-corolla-pad',
        'part_number' => 'IK-4361',
    ]);
    makePublicCatalogueProduct([
        'name' => 'Renault Clio rear brake pad',
        'slug' => 'renault-clio-pad',
        'part_number' => 'IK-4703',
    ]);

    $this->get('/catalogue/omtecht?search=IK-4361')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('products.total', 1)
            ->where('products.data.0.slug', $first->slug));

    $this->get('/catalogue?category_id='.$first->category_id)
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('filters.category_id', (string) $first->category_id)
            ->where('products.total', 2));
});

it('opens public product details from the catalogue', function () {
    $product = makePublicCatalogueProduct([
        'name' => 'Toyota brake pad',
        'slug' => 'toyota-brake-pad',
        'image' => 'products/omtecht/toyota-pad.jpg',
    ]);

    $this->get('/catalogue/produit/'.$product->slug)
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Catalogue/Show')
            ->where('product.slug', $product->slug)
            ->where('product.part_number', 'IK-1000')
            ->where('product.ref_gdb', '1000')
            ->where('product.ref_oem', 'OEM-1000'));
});
