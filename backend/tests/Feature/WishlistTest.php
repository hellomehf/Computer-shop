<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\User;

beforeEach(function () {
    $this->category = Category::create(['name' => 'Keyboards', 'slug' => 'keyboards']);
    $this->product = Product::create([
        'name' => 'Retro RGB Keyboard',
        'slug' => 'retro-rgb-keyboard',
        'price' => 79.99,
        'sku' => 'PT-WSH-1',
        'stock_quantity' => 10,
        'category_id' => $this->category->id,
        'thumbnail_icon' => '⌨️',
        'status' => 'active',
    ]);
});

it('adds a product to the wishlist', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->postJson('/api/v1/wishlist', ['product_id' => $this->product->id])
        ->assertStatus(201)
        ->assertJsonPath('wished', true);

    $this->assertDatabaseHas('wishlists', [
        'user_id' => $user->id,
        'product_id' => $this->product->id,
    ]);
});

it('lists the wishlist', function () {
    $user = User::factory()->create();
    $user->wishlist()->create(['product_id' => $this->product->id]);

    $this->actingAs($user)->getJson('/api/v1/wishlist')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.product.name', 'Retro RGB Keyboard');
});

it('removes a product from the wishlist', function () {
    $user = User::factory()->create();
    $user->wishlist()->create(['product_id' => $this->product->id]);

    $this->actingAs($user)->deleteJson("/api/v1/wishlist/{$this->product->id}")
        ->assertOk()
        ->assertJsonPath('wished', false);

    $this->assertDatabaseCount('wishlists', 0);
});

it('does not duplicate wishlist entries', function () {
    $user = User::factory()->create();
    $user->wishlist()->create(['product_id' => $this->product->id]);

    $this->actingAs($user)->postJson('/api/v1/wishlist', ['product_id' => $this->product->id])
        ->assertOk();

    expect($user->wishlist()->count())->toBe(1);
});
