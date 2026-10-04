<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

function adminProductsCategory(string $name = 'Freinage'): Category
{
    return Category::create(['name' => $name, 'slug' => str($name)->slug()]);
}

function signInAsProductAdmin(): User
{
    $admin = User::factory()->create(['is_admin' => true]);
    test()->actingAs($admin);

    return $admin;
}

it('creates a regular brand product with the selected category synchronized', function () {
    signInAsProductAdmin();
    $category = adminProductsCategory();

    $this->post(route('admin.products.store'), [
        'brand' => 'atek',
        'name' => 'Plaquette standard',
        'category_id' => $category->id,
        'is_active' => '1',
    ])->assertRedirect(route('admin.products.index'));

    $this->assertDatabaseHas('products', [
        'brand' => 'atek',
        'name' => 'Plaquette standard',
        'category_id' => $category->id,
        'category' => $category->name,
        'ref_gdb' => null,
        'ref_oem' => null,
        'is_active' => true,
    ]);
});

it('requires a valid category when creating a product', function () {
    signInAsProductAdmin();

    $this->post(route('admin.products.store'), [
        'brand' => 'atek',
        'name' => 'Sans catégorie',
        'is_active' => '1',
    ])->assertSessionHasErrors('category_id');

    $this->assertDatabaseMissing('products', ['name' => 'Sans catégorie']);
});

it('creates and updates an OMTECHT product with its references and uploaded schema image', function () {
    signInAsProductAdmin();
    $category = adminProductsCategory();
    Storage::fake('public');

    $this->post(route('admin.products.store'), [
        'brand' => 'omtecht',
        'name' => 'Compatibilité véhicule',
        'part_number' => 'OMT-1823',
        'ref_gdb' => '3243',
        'ref_oem' => '446652010',
        'category_id' => $category->id,
        'is_active' => '1',
        'image' => UploadedFile::fake()->image('schema.png'),
    ])->assertRedirect(route('admin.products.index'));

    $product = Product::query()->where('part_number', 'OMT-1823')->firstOrFail();

    expect($product->category)->toBe($category->name)
        ->and($product->ref_gdb)->toBe('3243')
        ->and($product->ref_oem)->toBe('446652010')
        ->and($product->image)->toStartWith('products/');

    Storage::disk('public')->assertExists($product->image);

    $originalImage = $product->image;
    $this->put(route('admin.products.update', $product), [
        'brand' => 'omtecht',
        'name' => 'Compatibilité véhicule mise à jour',
        'part_number' => 'OMT-1823',
        'ref_gdb' => '3244',
        'ref_oem' => '446652011',
        'category_id' => $category->id,
        'is_active' => '1',
    ])->assertRedirect(route('admin.products.index'));

    expect($product->fresh()->ref_gdb)->toBe('3244')
        ->and($product->fresh()->ref_oem)->toBe('446652011')
        ->and($product->fresh()->image)->toBe($originalImage);
    Storage::disk('public')->assertExists($originalImage);
});

it('preserves a static image when editing without an upload and clears OMTECHT refs after switching brands', function () {
    signInAsProductAdmin();
    $oldCategory = adminProductsCategory();
    $newCategory = adminProductsCategory('Suspension');
    $product = Product::create([
        'brand' => 'omtecht',
        'name' => 'Ancienne désignation',
        'part_number' => 'OMT-OLD',
        'ref_gdb' => '111',
        'ref_oem' => '222',
        'category_id' => $oldCategory->id,
        'category' => $oldCategory->name,
        'image' => 'images/products/omtecht/old-schema.png',
        'is_active' => true,
    ]);

    $this->put(route('admin.products.update', $product), [
        'brand' => 'atek',
        'name' => 'Nouvelle désignation',
        'part_number' => 'ATEK-1',
        'category_id' => $newCategory->id,
        'is_active' => '1',
    ])->assertRedirect(route('admin.products.index'));

    $product->refresh();

    expect($product->image)->toBe('images/products/omtecht/old-schema.png')
        ->and($product->category_id)->toBe($newCategory->id)
        ->and($product->category)->toBe($newCategory->name)
        ->and($product->ref_gdb)->toBeNull()
        ->and($product->ref_oem)->toBeNull();
});

it('keeps the existing upload when storing its replacement fails', function () {
    signInAsProductAdmin();
    $category = adminProductsCategory();
    Storage::fake('public');
    $disk = Storage::disk('public');
    $oldImage = $disk->putFile('products', UploadedFile::fake()->image('old.png'));
    $product = Product::create([
        'brand' => 'atek',
        'name' => 'Produit existant',
        'category_id' => $category->id,
        'category' => $category->name,
        'image' => $oldImage,
        'is_active' => true,
    ]);

    $failingDisk = Mockery::mock($disk)->makePartial();
    $failingDisk->shouldReceive('putFileAs')->once()->andReturn(false);
    Storage::shouldReceive('disk')->with('public')->andReturn($failingDisk);

    $this->put(route('admin.products.update', $product), [
        'brand' => 'atek',
        'name' => 'Produit existant',
        'category_id' => $category->id,
        'is_active' => '1',
        'image' => UploadedFile::fake()->image('replacement.png'),
    ])->assertSessionHasErrors('image');

    expect($product->fresh()->image)->toBe($oldImage);
    $disk->assertExists($oldImage);
});

it('deletes an uploaded image with its product but leaves static image paths alone', function () {
    signInAsProductAdmin();
    $category = adminProductsCategory();
    Storage::fake('public');
    $disk = Storage::disk('public');
    $uploadedImage = $disk->putFile('products', UploadedFile::fake()->image('uploaded.png'));
    $uploadedProduct = Product::create([
        'brand' => 'atek',
        'name' => 'Upload produit',
        'category_id' => $category->id,
        'category' => $category->name,
        'image' => $uploadedImage,
        'is_active' => true,
    ]);

    $this->delete(route('admin.products.destroy', $uploadedProduct))
        ->assertRedirect(route('admin.products.index'));

    $disk->assertMissing($uploadedImage);
    $this->assertDatabaseMissing('products', ['id' => $uploadedProduct->id]);

    $staticProduct = Product::create([
        'brand' => 'atek',
        'name' => 'Image statique',
        'category_id' => $category->id,
        'category' => $category->name,
        'image' => 'images/products/atek/static.png',
        'is_active' => true,
    ]);

    $this->delete(route('admin.products.destroy', $staticProduct))
        ->assertRedirect(route('admin.products.index'));

    $this->assertDatabaseMissing('products', ['id' => $staticProduct->id]);
    $this->assertDatabaseMissing('products', ['image' => 'images/products/atek/static.png']);
});

it('renders the registered product show route', function () {
    signInAsProductAdmin();
    $category = adminProductsCategory();
    $product = Product::create([
        'brand' => 'omtecht',
        'name' => 'Détail OMTECHT',
        'part_number' => 'OMT-1',
        'ref_gdb' => '10',
        'ref_oem' => '20',
        'category_id' => $category->id,
        'category' => $category->name,
        'is_active' => true,
    ]);

    $this->get(route('admin.products.show', $product))
        ->assertOk()
        ->assertSee('REF GDB')
        ->assertSee('REF OEM')
        ->assertSee('Détail OMTECHT');
});
