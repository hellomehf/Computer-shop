<?php

use App\Models\Cart;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    $this->category = Category::create(['name' => 'Keyboards', 'slug' => 'keyboards']);
    $this->product = Product::create([
        'name' => 'Retro RGB Keyboard',
        'slug' => 'retro-rgb-keyboard',
        'price' => 79.99,
        'sku' => 'PT-CART-1',
        'stock_quantity' => 10,
        'category_id' => $this->category->id,
        'thumbnail_icon' => '⌨️',
        'status' => 'active',
    ]);
    $this->product2 = Product::create([
        'name' => 'Cyber Mouse',
        'slug' => 'cyber-mouse',
        'price' => 49.99,
        'sku' => 'PT-CART-2',
        'stock_quantity' => 5,
        'category_id' => $this->category->id,
        'thumbnail_icon' => '🖱️',
        'status' => 'active',
    ]);
});

it('creates a guest cart with a token', function () {
    $response = $this->getJson('/api/v1/cart');

    $response->assertOk()
        ->assertJsonPath('data.items_count', 0)
        ->assertJsonStructure(['data' => ['token']]);
});

it('adds items to a guest cart', function () {
    $token = (string) Str::uuid();

    $this->withHeaders(['X-Cart-Token' => $token])
        ->postJson('/api/v1/cart/items', ['product_id' => $this->product->id, 'quantity' => 2])
        ->assertOk()
        ->assertJsonPath('data.items_count', 2)
        ->assertJsonPath('data.subtotal', 159.98);

    $this->assertDatabaseHas('cart_items', [
        'cart_id' => Cart::where('session_token', $token)->first()->id,
        'product_id' => $this->product->id,
        'quantity' => 2,
    ]);
});

it('adds items to an authenticated users cart', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->postJson('/api/v1/cart/items', ['product_id' => $this->product->id])
        ->assertOk()
        ->assertJsonPath('data.items_count', 1);

    $this->assertDatabaseHas('carts', ['user_id' => $user->id]);
});

it('increments quantity when the same product is added twice', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->postJson('/api/v1/cart/items', ['product_id' => $this->product->id]);
    $this->actingAs($user)->postJson('/api/v1/cart/items', ['product_id' => $this->product->id, 'quantity' => 3]);

    $this->getJson('/api/v1/cart')
        ->assertOk()
        ->assertJsonPath('data.items_count', 4)
        ->assertJsonPath('data.items_total', 1);
});

it('updates a cart item quantity', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->postJson('/api/v1/cart/items', ['product_id' => $this->product->id]);

    $itemId = Cart::where('user_id', $user->id)->first()->items()->first()->id;

    $this->actingAs($user)
        ->patchJson("/api/v1/cart/items/{$itemId}", ['quantity' => 5])
        ->assertOk()
        ->assertJsonPath('data.items_count', 5);
});

it('removes a cart item', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->postJson('/api/v1/cart/items', ['product_id' => $this->product->id]);

    $itemId = Cart::where('user_id', $user->id)->first()->items()->first()->id;

    $this->actingAs($user)
        ->deleteJson("/api/v1/cart/items/{$itemId}")
        ->assertOk()
        ->assertJsonPath('data.items_count', 0);
});

it('does not allow modifying another carts items', function () {
    $owner = User::factory()->create();
    $intruder = User::factory()->create();

    Sanctum::actingAs($owner);
    $this->postJson('/api/v1/cart/items', ['product_id' => $this->product->id]);
    $itemId = Cart::where('user_id', $owner->id)->first()->items()->first()->id;

    Sanctum::actingAs($intruder);
    $this->patchJson("/api/v1/cart/items/{$itemId}", ['quantity' => 5])
        ->assertForbidden();
});

it('merges a guest cart into a user cart on login', function () {
    $user = User::factory()->create();
    $guestToken = (string) Str::uuid();

    $this->withHeaders(['X-Cart-Token' => $guestToken])
        ->postJson('/api/v1/cart/items', ['product_id' => $this->product->id]);

    $this->actingAs($user)
        ->postJson('/api/v1/cart/merge', ['session_token' => $guestToken])
        ->assertOk()
        ->assertJsonPath('data.items_count', 1);
});
