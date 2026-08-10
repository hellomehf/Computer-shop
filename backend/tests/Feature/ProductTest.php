<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\User;

beforeEach(function () {
    $this->category = Category::create(['name' => 'Keyboards', 'slug' => 'keyboards', 'icon' => '⌨']);
    $this->category2 = Category::create(['name' => 'Mice', 'slug' => 'mice', 'icon' => '🖱']);

    Product::create([
        'name' => 'Retro RGB Keyboard',
        'slug' => 'retro-rgb-keyboard',
        'price' => 79.99,
        'sku' => 'PT-0001',
        'stock_quantity' => 42,
        'category_id' => $this->category->id,
        'thumbnail_icon' => '⌨️',
        'badge' => 'HOT',
        'rating_avg' => 4.8,
        'rating_count' => 100,
        'status' => 'active',
    ]);

    Product::create([
        'name' => 'Cyber Mouse Pro',
        'slug' => 'cyber-mouse-pro',
        'price' => 49.99,
        'sku' => 'PT-0002',
        'stock_quantity' => 0,
        'category_id' => $this->category2->id,
        'thumbnail_icon' => '🖱️',
        'badge' => 'NEW',
        'rating_avg' => 4.5,
        'rating_count' => 50,
        'status' => 'active',
    ]);

    Product::create([
        'name' => 'Draft Keyboard',
        'slug' => 'draft-keyboard',
        'price' => 10,
        'sku' => 'PT-0003',
        'stock_quantity' => 5,
        'category_id' => $this->category->id,
        'thumbnail_icon' => '⌨️',
        'status' => 'draft',
    ]);
});

it('lists active products only', function () {
    $response = $this->getJson('/api/v1/products');

    $response->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonMissing(['name' => 'Draft Keyboard']);
});

it('filters products by category', function () {
    $this->getJson('/api/v1/products?category=keyboards')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.name', 'Retro RGB Keyboard');
});

it('filters products by price range', function () {
    $this->getJson('/api/v1/products?min_price=60&max_price=90')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.name', 'Retro RGB Keyboard');
});

it('filters in-stock products', function () {
    $this->getJson('/api/v1/products?in_stock=1')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.name', 'Retro RGB Keyboard');
});

it('sorts products by price ascending', function () {
    $response = $this->getJson('/api/v1/products?sort=price_asc');

    $response->assertOk();
    $prices = collect($response->json('data'))->pluck('price')->all();
    expect($prices)->toBe([49.99, 79.99]);
});

it('searches products', function () {
    $this->getJson('/api/v1/products?search=keyboard')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.name', 'Retro RGB Keyboard');
});

it('auto-generates a unique sku from the category name', function () {
    Product::create([
        'name' => 'First Board',
        'slug' => 'first-board',
        'price' => 10,
        'stock_quantity' => 5,
        'category_id' => $this->category->id,
        'thumbnail_icon' => '⌨️',
        'status' => 'active',
    ]);

    $first = Product::where('slug', 'first-board')->first();
    expect($first->sku)->toBe('KEY-001');

    Product::create([
        'name' => 'Second Board',
        'slug' => 'second-board',
        'price' => 20,
        'stock_quantity' => 5,
        'category_id' => $this->category->id,
        'thumbnail_icon' => '⌨️',
        'status' => 'active',
    ]);

    $second = Product::where('slug', 'second-board')->first();
    expect($second->sku)->toBe('KEY-002');
});

it('shows a product detail with reviews', function () {
    $product = Product::where('slug', 'retro-rgb-keyboard')->first();
    $user = User::factory()->create();
    $product->reviews()->create([
        'user_id' => $user->id,
        'rating' => 5,
        'comment' => 'Great board.',
        'is_verified_purchase' => true,
    ]);

    $this->getJson('/api/v1/products/retro-rgb-keyboard')
        ->assertOk()
        ->assertJsonPath('data.name', 'Retro RGB Keyboard')
        ->assertJsonMissing(['compare_at_price' => 99.99])
        ->assertJsonPath('data.low_stock', false)
        ->assertJsonStructure(['data' => ['reviews', 'specs', 'reviews_summary']]);
});

it('returns related products', function () {
    Product::create([
        'name' => 'Another Board',
        'slug' => 'another-board',
        'price' => 60,
        'sku' => 'PT-0004',
        'stock_quantity' => 5,
        'category_id' => $this->category->id,
        'thumbnail_icon' => '⌨️',
        'status' => 'active',
    ]);

    $this->getJson('/api/v1/products/retro-rgb-keyboard/related')
        ->assertOk()
        ->assertJsonCount(1, 'data');
});

it('returns 404 for unknown product', function () {
    $this->getJson('/api/v1/products/does-not-exist')->assertNotFound();
});

it('returns the home page aggregate payload', function () {
    $response = $this->getJson('/api/v1/home');

    $response->assertOk()
        ->assertJsonStructure([
            'categories',
            'featured',
            'best_sellers',
            'new_arrivals',
            'testimonials',
        ])
        ->assertJsonMissing(['on_sale' => []]);
});

it('lists categories with product counts', function () {
    $this->getJson('/api/v1/categories')
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('data.0.products_count', 2);
});
