<?php

use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

beforeEach(function () {
    $this->category = Category::create(['name' => 'Keyboards', 'slug' => 'keyboards']);
    $this->product = Product::create([
        'name' => 'Retro RGB Keyboard',
        'slug' => 'retro-rgb-keyboard',
        'price' => 79.99,
        'sku' => 'PT-REV-1',
        'stock_quantity' => 10,
        'category_id' => $this->category->id,
        'thumbnail_icon' => '⌨️',
        'status' => 'active',
    ]);
});

it('stores an address and marks it default', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->postJson('/api/v1/account/addresses', [
        'label' => 'Home',
        'line1' => '1 Retro Lane',
        'city' => 'Pixelville',
        'state' => 'CA',
        'postal_code' => '90210',
        'country' => 'US',
        'is_default' => true,
    ])->assertStatus(201)
        ->assertJsonPath('address.is_default', true);

    $this->assertDatabaseHas('addresses', ['user_id' => $user->id, 'line1' => '1 Retro Lane']);
});

it('allows one default address at a time', function () {
    $user = User::factory()->create();
    $first = $user->addresses()->create([
        'label' => 'Home',
        'line1' => '1 First St',
        'city' => 'A',
        'postal_code' => '1',
        'country' => 'US',
        'is_default' => true,
    ]);

    $this->actingAs($user)->postJson('/api/v1/account/addresses', [
        'line1' => '2 Second St',
        'city' => 'B',
        'postal_code' => '2',
        'country' => 'US',
        'is_default' => true,
    ])->assertStatus(201);

    expect($first->fresh()->is_default)->toBeFalse();
});

it('updates the profile', function () {
    $user = User::factory()->create(['name' => 'Old Name']);

    $this->actingAs($user)->patchJson('/api/v1/account/profile', [
        'name' => 'New Name',
        'avatar' => '🧑',
    ])->assertOk()
        ->assertJsonPath('user.name', 'New Name');
});

it('updates the password with the correct current password', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->patchJson('/api/v1/account/password', [
        'current_password' => 'password',
        'password' => 'new-password-123',
        'password_confirmation' => 'new-password-123',
    ])->assertOk();

    expect(Hash::check('new-password-123', $user->fresh()->password))->toBeTrue();
});

it('rejects a wrong current password', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->patchJson('/api/v1/account/password', [
        'current_password' => 'nope',
        'password' => 'new-password-123',
        'password_confirmation' => 'new-password-123',
    ])->assertStatus(422)
        ->assertJsonValidationErrors('current_password');
});

it('submits a review with verified purchase flag', function () {
    $user = User::factory()->create();
    $order = Order::factory()->create(['user_id' => $user->id, 'status' => 'delivered']);
    OrderItem::create([
        'order_id' => $order->id,
        'product_id' => $this->product->id,
        'product_name' => $this->product->name,
        'unit_price' => $this->product->price,
        'quantity' => 1,
        'thumbnail_icon' => '⌨️',
    ]);

    $this->actingAs($user)->postJson('/api/v1/products/retro-rgb-keyboard/reviews', [
        'rating' => 5,
        'comment' => 'Lovely clicky.',
    ])->assertStatus(201)
        ->assertJsonPath('review.is_verified_purchase', true);

    expect((float) $this->product->fresh()->rating_avg)->toBe(5.0);
});

it('prevents duplicate reviews', function () {
    $user = User::factory()->create();
    $this->product->reviews()->create(['user_id' => $user->id, 'rating' => 4]);

    $this->actingAs($user)->postJson('/api/v1/products/retro-rgb-keyboard/reviews', [
        'rating' => 5,
        'comment' => 'Again.',
    ])->assertStatus(422);
});
