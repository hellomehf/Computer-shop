<?php

use App\Models\Category;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->category = Category::create(['name' => 'Keyboards', 'slug' => 'keyboards', 'icon' => '⌨']);
    $this->admin = User::factory()->admin()->create();
});

it('denies admin endpoints to customers', function () {
    $customer = User::factory()->create();

    $this->actingAs($customer)->getJson('/api/v1/admin/dashboard')->assertForbidden();
});

it('requires authentication for admin endpoints', function () {
    $this->getJson('/api/v1/admin/dashboard')->assertUnauthorized();
});

it('shows dashboard stats for an admin', function () {
    Product::factory()->create(['category_id' => $this->category->id]);
    $customer = User::factory()->create();
    Order::factory()->create(['user_id' => $customer->id, 'status' => 'paid', 'payment_status' => 'paid']);

    $this->actingAs($this->admin)->getJson('/api/v1/admin/dashboard')
        ->assertOk()
        ->assertJsonStructure([
            'cards' => ['revenue_today', 'revenue_month', 'orders_count', 'pending_orders', 'products_count', 'low_stock', 'customers_count'],
            'recent_orders',
            'recent_customers',
        ]);
});

it('creates a product as an admin', function () {
    $this->actingAs($this->admin)->postJson('/api/v1/admin/products', [
        'name' => 'New Gadget',
        'price' => 59.99,
        'sku' => 'PT-NEW-1',
        'stock_quantity' => 20,
        'category_id' => $this->category->id,
        'thumbnail_icon' => '⌨️',
        'badge' => 'NEW',
        'is_featured' => true,
        'status' => 'active',
    ])->assertStatus(201)
        ->assertJsonPath('product.name', 'New Gadget')
        ->assertJsonPath('product.is_featured', true);

    $this->assertDatabaseHas('products', ['sku' => 'PT-NEW-1']);
});

it('creates a product with a unique slug when the name already exists', function () {
    Product::factory()->create(['name' => 'Retro RGB Keyboard', 'slug' => 'retro-rgb-keyboard', 'category_id' => $this->category->id]);

    $this->actingAs($this->admin)->postJson('/api/v1/admin/products', [
        'name' => 'Retro RGB Keyboard',
        'price' => 79.99,
        'sku' => 'PT-NEW-2',
        'stock_quantity' => 10,
        'category_id' => $this->category->id,
        'status' => 'active',
    ])->assertStatus(201)
        ->assertJsonPath('product.slug', 'retro-rgb-keyboard-2');

    $this->assertDatabaseHas('products', ['slug' => 'retro-rgb-keyboard-2']);
});

it('creates a product with an uploaded image', function () {
    Storage::fake('public');

    $this->actingAs($this->admin)->post('/api/v1/admin/products', [
        'name' => 'Imaged Board',
        'price' => 89.99,
        'sku' => 'PT-IMG-1',
        'stock_quantity' => 5,
        'category_id' => $this->category->id,
        'thumbnail_icon' => '⌨️',
        'image' => UploadedFile::fake()->image('keyboard.jpg', 200, 200),
        'specs' => '{"connectivity":"Wired"}',
        'status' => 'active',
    ])->assertStatus(201)
        ->assertJsonPath('product.image', fn ($url) => str_contains($url, '/storage/'));

    $product = Product::where('sku', 'PT-IMG-1')->first();

    expect($product->image)->toStartWith('products/');
    expect($product->specs)->toBe(['connectivity' => 'Wired']);
    Storage::disk('public')->assertExists($product->image);
});

it('replaces a product image on update', function () {
    Storage::fake('public');

    $product = Product::factory()->create(['category_id' => $this->category->id, 'slug' => 'replacer']);
    $product->forceFill(['image' => 'products/old.png'])->save();
    Storage::disk('public')->put('products/old.png', 'old');

    $this->actingAs($this->admin)->put("/api/v1/admin/products/{$product->id}", [
        'image' => UploadedFile::fake()->image('new.jpg', 200, 200),
    ])->assertOk()
        ->assertJsonPath('product.image', fn ($url) => str_contains($url, '/storage/'));

    expect($product->fresh()->image)->toStartWith('products/');
    Storage::disk('public')->assertExists($product->fresh()->image);
    Storage::disk('public')->assertMissing('products/old.png');
});

it('removes a product image on update', function () {
    Storage::fake('public');

    $product = Product::factory()->create(['category_id' => $this->category->id]);
    $product->forceFill(['image' => 'products/old.png'])->save();
    Storage::disk('public')->put('products/old.png', 'old');

    $this->actingAs($this->admin)->put("/api/v1/admin/products/{$product->id}", [
        'remove_image' => true,
    ])->assertOk()
        ->assertJsonPath('product.image', null);

    expect($product->fresh()->image)->toBeNull();
    Storage::disk('public')->assertMissing('products/old.png');
});

it('deletes the stored image file when a product is deleted', function () {
    Storage::fake('public');

    $product = Product::factory()->create(['category_id' => $this->category->id]);
    $product->forceFill(['image' => 'products/gone.png'])->save();
    Storage::disk('public')->put('products/gone.png', 'content');

    $this->actingAs($this->admin)->deleteJson("/api/v1/admin/products/{$product->id}")
        ->assertOk();

    Storage::disk('public')->assertMissing('products/gone.png');
});

it('updates a product as an admin', function () {
    $product = Product::factory()->create(['category_id' => $this->category->id, 'price' => 10]);

    $this->actingAs($this->admin)->putJson("/api/v1/admin/products/{$product->id}", [
        'price' => 25.0,
        'stock_quantity' => 100,
    ])->assertOk()
        ->assertJsonPath('product.price', 25);

    expect($product->fresh()->stock_quantity)->toBe(100);
});

it('deletes a product as an admin', function () {
    $product = Product::factory()->create(['category_id' => $this->category->id]);

    $this->actingAs($this->admin)->deleteJson("/api/v1/admin/products/{$product->id}")
        ->assertOk();

    $this->assertDatabaseMissing('products', ['id' => $product->id]);
});

it('lists products for the admin', function () {
    Product::factory(3)->create(['category_id' => $this->category->id]);

    $this->actingAs($this->admin)->getJson('/api/v1/admin/products')
        ->assertOk()
        ->assertJsonCount(3, 'data');
});

it('creates a category as an admin', function () {
    $this->actingAs($this->admin)->postJson('/api/v1/admin/categories', [
        'name' => 'Webcams',
        'icon' => '📷',
    ])->assertStatus(201)
        ->assertJsonPath('category.slug', 'webcams');
});

it('deletes a category with products returns 422', function () {
    Product::factory()->create(['category_id' => $this->category->id]);

    $this->actingAs($this->admin)->deleteJson("/api/v1/admin/categories/{$this->category->id}")
        ->assertStatus(422);
});

it('updates an order status as an admin', function () {
    $customer = User::factory()->create();
    $order = Order::factory()->create(['user_id' => $customer->id]);

    $this->actingAs($this->admin)->patchJson("/api/v1/admin/orders/{$order->id}/status", [
        'status' => 'shipped',
    ])->assertOk()
        ->assertJsonPath('order.status', 'shipped');

    expect($order->fresh()->shipped_at)->not->toBeNull();
});

it('refunds a paid order', function () {
    $customer = User::factory()->create();
    $order = Order::factory()->create([
        'user_id' => $customer->id,
        'payment_status' => 'paid',
    ]);

    $this->actingAs($this->admin)->postJson("/api/v1/admin/orders/{$order->id}/refund")
        ->assertOk()
        ->assertJsonPath('order.payment_status', 'refunded');
});

it('lists customers as an admin', function () {
    User::factory(3)->create();

    $this->actingAs($this->admin)->getJson('/api/v1/admin/customers')
        ->assertOk()
        ->assertJsonCount(3, 'data');
});

it('manages coupons as an admin', function () {
    $this->actingAs($this->admin)->postJson('/api/v1/admin/coupons', [
        'code' => 'ADMIN10',
        'discount_type' => 'percent',
        'discount_value' => 10,
    ])->assertStatus(201);

    $coupon = Coupon::where('code', 'ADMIN10')->first();

    $this->actingAs($this->admin)->putJson("/api/v1/admin/coupons/{$coupon->id}", [
        'is_active' => false,
    ])->assertOk();

    expect($coupon->fresh()->is_active)->toBeFalse();
});

it('returns sales report data', function () {
    $customer = User::factory()->create();
    Order::factory(2)->create(['user_id' => $customer->id, 'payment_status' => 'paid', 'status' => 'paid']);

    $this->actingAs($this->admin)->getJson('/api/v1/admin/reports/sales?days=30')
        ->assertOk()
        ->assertJsonStructure(['days', 'total_revenue', 'orders_count', 'average_order_value', 'series']);
});

it('returns top products report', function () {
    $customer = User::factory()->create();
    $product = Product::factory()->create(['category_id' => $this->category->id]);
    $order = Order::factory()->create(['user_id' => $customer->id, 'payment_status' => 'paid', 'status' => 'paid']);
    OrderItem::create([
        'order_id' => $order->id,
        'product_id' => $product->id,
        'product_name' => $product->name,
        'unit_price' => $product->price,
        'quantity' => 3,
        'thumbnail_icon' => '⌨️',
    ]);

    $this->actingAs($this->admin)->getJson('/api/v1/admin/reports/top-products')
        ->assertOk()
        ->assertJsonPath('top_products.0.name', $product->name)
        ->assertJsonPath('top_products.0.total_quantity', 3);
});
