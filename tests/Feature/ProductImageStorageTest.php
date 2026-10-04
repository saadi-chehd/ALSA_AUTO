<?php

use App\Models\Category;
use App\Models\Product;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Support\Facades\Storage;

it('uses local public storage by default and maps Cloud variables when public is the selected disk', function () {
    $publicDisk = config('filesystems.disks.public');

    if (config('filesystems.default') === 'public') {
        expect($publicDisk['driver'])->toBe('s3')
            ->and($publicDisk['bucket'])->toBe(env('AWS_BUCKET'))
            ->and($publicDisk['key'])->toBe(env('AWS_ACCESS_KEY_ID'))
            ->and($publicDisk['secret'])->toBe(env('AWS_SECRET_ACCESS_KEY'))
            ->and($publicDisk['region'])->toBe(env('AWS_REGION', env('AWS_DEFAULT_REGION')))
            ->and($publicDisk['endpoint'])->toBe(env('AWS_ENDPOINT_URL', env('AWS_ENDPOINT')))
            ->and($publicDisk['url'])->toBe(env('AWS_URL'))
            ->and(array_key_exists('visibility', $publicDisk))->toBeFalse();
    } else {
        expect($publicDisk['driver'])->toBe('local')
            ->and($publicDisk['root'])->toBe(storage_path('app/public'))
            ->and($publicDisk['visibility'])->toBe('public');
    }
});

it('generates uploaded product image URLs through the configured public disk', function () {
    $imagePath = 'products/omtecht/catalogue/item-100.jpg';
    $disk = Mockery::mock(Filesystem::class);
    $disk->shouldReceive('url')
        ->once()
        ->with($imagePath)
        ->andReturn('https://public-bucket.example.test/'.$imagePath);
    Storage::shouldReceive('disk')->once()->with('public')->andReturn($disk);

    $product = new Product;
    $product->image = $imagePath;

    expect($product->image_url)->toBe('https://public-bucket.example.test/'.$imagePath);
});

it('leaves existing public images paths unchanged and serves them from the app public directory', function () {
    $imagePath = 'images/products/omtecht/Freinage/plaquettes-frein.jpg';
    $category = Category::query()->create(['name' => 'Freinage', 'slug' => 'freinage']);
    $product = Product::query()->create([
        'name' => 'OMTECHT example product',
        'slug' => 'omtecht-example-product',
        'brand' => 'omtecht',
        'category' => $category->name,
        'category_id' => $category->id,
        'image' => $imagePath,
        'is_active' => true,
    ]);

    expect($product->fresh()->image)->toBe($imagePath)
        ->and($product->image_url)->toBe(asset($imagePath));
});
