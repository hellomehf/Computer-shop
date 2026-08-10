<?php

use App\Mail\OrderConfirmation;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

beforeEach(function () {
    $this->category = Category::create(['name' => 'Keyboards', 'slug' => 'keyboards']);
    $this->product = Product::create([
        'name' => 'Retro RGB Keyboard',
        'slug' => 'retro-rgb-keyboard',
        'price' => 79.99,
        'sku' => 'PT-CHK-1',
        'stock_quantity' => 10,
        'category_id' => $this->category->id,
        'thumbnail_icon' => '⌨️',
        'status' => 'active',
    ]);
});

it('places an order for an authenticated user', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->postJson('/api/v1/cart/items', ['product_id' => $this->product->id, 'quantity' => 2]);

    $response = $this->actingAs($user)->postJson('/api/v1/checkout', [
        'shipping_address' => [
            'line1' => '123 Main St',
            'city' => 'Springfield',
            'postal_code' => '12345',
            'country' => 'US',
        ],
        'billing_same_as_shipping' => true,
        'shipping_method' => 'standard',
        'payment_method' => 'card',
        'payment_token' => 'tok_test_123',
    ]);

    $response->assertStatus(201)
        ->assertJsonPath('order.subtotal', 159.98)
        ->assertJsonPath('order.items.0.quantity', 2);

    $this->assertDatabaseHas('orders', [
        'user_id' => $user->id,
        'status' => 'paid',
        'subtotal' => 159.98,
        'shipping' => 0,
    ]);

    $this->assertDatabaseHas('products', [
        'id' => $this->product->id,
        'stock_quantity' => 8,
    ]);
});

it('snapshots the product image and category name on order items', function () {
    $this->product->update(['image' => 'products/demo.png']);
    $user = User::factory()->create();

    $this->actingAs($user)
        ->postJson('/api/v1/cart/items', ['product_id' => $this->product->id, 'quantity' => 1]);

    $response = $this->actingAs($user)->postJson('/api/v1/checkout', [
        'shipping_address' => [
            'line1' => '123 Main St',
            'city' => 'Springfield',
            'postal_code' => '12345',
            'country' => 'US',
        ],
        'billing_same_as_shipping' => true,
        'shipping_method' => 'standard',
        'payment_method' => 'card',
        'payment_token' => 'tok_test_123',
    ]);

    $response->assertStatus(201)
        ->assertJsonPath('order.items.0.image', asset('storage/products/demo.png'))
        ->assertJsonPath('order.items.0.category_name', 'Keyboards');

    $this->assertDatabaseHas('order_items', [
        'product_id' => $this->product->id,
        'image' => 'products/demo.png',
        'category_name' => 'Keyboards',
    ]);
});

it('queues an order confirmation email on checkout', function () {
    Mail::fake();

    $user = User::factory()->create();

    $this->actingAs($user)->postJson('/api/v1/cart/items', ['product_id' => $this->product->id]);

    $this->actingAs($user)->postJson('/api/v1/checkout', [
        'shipping_address' => [
            'line1' => '123 Main St',
            'city' => 'Springfield',
            'postal_code' => '12345',
            'country' => 'US',
        ],
        'billing_same_as_shipping' => true,
        'shipping_method' => 'standard',
        'payment_method' => 'card',
    ])->assertStatus(201);

    Mail::assertQueued(OrderConfirmation::class, function (OrderConfirmation $mail) use ($user) {
        return $mail->hasTo($user->email) && $mail->order->user_id === $user->id;
    });
});

it('applies a percent coupon discount', function () {
    $user = User::factory()->create();
    $coupon = Coupon::create([
        'code' => 'PIXEL10',
        'discount_type' => 'percent',
        'discount_value' => 10,
        'expires_at' => now()->addDay(),
        'is_active' => true,
    ]);

    $this->actingAs($user)->postJson('/api/v1/cart/items', ['product_id' => $this->product->id]);

    $this->actingAs($user)->postJson('/api/v1/checkout', [
        'shipping_address' => [
            'line1' => '123 Main St',
            'city' => 'Springfield',
            'postal_code' => '12345',
            'country' => 'US',
        ],
        'billing_same_as_shipping' => true,
        'shipping_method' => 'standard',
        'payment_method' => 'card',
        'coupon_code' => 'PIXEL10',
    ])->assertStatus(201)
        ->assertJsonPath('order.discount', 8)
        ->assertJsonPath('order.total', 82.74);

    expect($coupon->fresh()->used_count)->toBe(1);
});

it('rejects an invalid coupon at checkout', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->postJson('/api/v1/cart/items', ['product_id' => $this->product->id]);

    $this->actingAs($user)->postJson('/api/v1/checkout', [
        'shipping_address' => [
            'line1' => '123 Main St',
            'city' => 'Springfield',
            'postal_code' => '12345',
            'country' => 'US',
        ],
        'billing_same_as_shipping' => true,
        'shipping_method' => 'standard',
        'payment_method' => 'card',
        'coupon_code' => 'NOPE',
    ])->assertStatus(422);
});

it('rejects checkout with an empty cart', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->postJson('/api/v1/checkout', [
        'shipping_address' => [
            'line1' => '123 Main St',
            'city' => 'Springfield',
            'postal_code' => '12345',
            'country' => 'US',
        ],
        'billing_same_as_shipping' => true,
        'shipping_method' => 'standard',
        'payment_method' => 'card',
    ])->assertStatus(422);
});

it('validates a coupon via the public endpoint', function () {
    Coupon::create([
        'code' => 'FLASH20',
        'discount_type' => 'percent',
        'discount_value' => 20,
        'expires_at' => now()->addDay(),
        'is_active' => true,
    ]);

    $this->getJson('/api/v1/coupons/FLASH20')
        ->assertOk()
        ->assertJsonPath('valid', true);

    $this->getJson('/api/v1/coupons/EXPIRED99')
        ->assertStatus(422)
        ->assertJsonPath('valid', false);
});

it('applies free shipping over the threshold', function () {
    $user = User::factory()->create();
    $expensive = Product::create([
        'name' => 'Expensive Monitor',
        'slug' => 'expensive-monitor',
        'price' => 100.0,
        'sku' => 'PT-CHK-2',
        'stock_quantity' => 5,
        'category_id' => $this->category->id,
        'thumbnail_icon' => '💻',
        'status' => 'active',
    ]);

    $this->actingAs($user)->postJson('/api/v1/cart/items', ['product_id' => $expensive->id]);

    $this->actingAs($user)->postJson('/api/v1/checkout', [
        'shipping_address' => [
            'line1' => '123 Main St',
            'city' => 'Springfield',
            'postal_code' => '12345',
            'country' => 'US',
        ],
        'billing_same_as_shipping' => true,
        'shipping_method' => 'standard',
        'payment_method' => 'card',
    ])->assertStatus(201)->assertJsonPath('order.shipping', 0);
});
