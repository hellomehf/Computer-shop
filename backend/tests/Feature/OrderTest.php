<?php

use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;

beforeEach(function () {
    $this->category = Category::create(['name' => 'Keyboards', 'slug' => 'keyboards']);
    $this->product = Product::create([
        'name' => 'Retro RGB Keyboard',
        'slug' => 'retro-rgb-keyboard',
        'price' => 79.99,
        'sku' => 'PT-ORD-1',
        'stock_quantity' => 10,
        'category_id' => $this->category->id,
        'thumbnail_icon' => '⌨️',
        'status' => 'active',
    ]);
});

it('lists the authenticated users orders', function () {
    $user = User::factory()->create();
    $order = Order::factory()->create(['user_id' => $user->id]);

    $this->actingAs($user)->getJson('/api/v1/account/orders')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.order_number', $order->order_number);
});

it('shows an order detail', function () {
    $user = User::factory()->create();
    $order = Order::factory()->create(['user_id' => $user->id]);
    OrderItem::create([
        'order_id' => $order->id,
        'product_id' => $this->product->id,
        'product_name' => $this->product->name,
        'unit_price' => $this->product->price,
        'quantity' => 1,
        'thumbnail_icon' => '⌨️',
    ]);

    $this->actingAs($user)->getJson("/api/v1/account/orders/{$order->order_number}")
        ->assertOk()
        ->assertJsonPath('data.order_number', $order->order_number)
        ->assertJsonCount(1, 'data.items');
});

it('prevents viewing another users order', function () {
    $owner = User::factory()->create();
    $intruder = User::factory()->create();
    $order = Order::factory()->create(['user_id' => $owner->id]);

    $this->actingAs($intruder)->getJson("/api/v1/account/orders/{$order->order_number}")
        ->assertForbidden();
});

it('returns a 404 json response for an unknown order number', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->getJson('/api/v1/account/orders/PT-000000-XXXXX')
        ->assertNotFound();
});

it('reorders a past order into the cart', function () {
    $user = User::factory()->create();
    $order = Order::factory()->create(['user_id' => $user->id]);
    OrderItem::create([
        'order_id' => $order->id,
        'product_id' => $this->product->id,
        'product_name' => $this->product->name,
        'unit_price' => $this->product->price,
        'quantity' => 2,
        'thumbnail_icon' => '⌨️',
    ]);

    $this->actingAs($user)->postJson("/api/v1/account/orders/{$order->order_number}/reorder")
        ->assertOk()
        ->assertJsonPath('items_added', 1);

    $this->getJson('/api/v1/cart')->assertJsonPath('data.items_count', 2);
});
