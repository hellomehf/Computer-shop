<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    protected $model = Order::class;

    public function definition(): array
    {
        $subtotal = fake()->randomFloat(2, 30, 800);

        return [
            'user_id' => User::factory(),
            'status' => fake()->randomElement(['pending', 'paid', 'processing', 'shipped', 'delivered']),
            'subtotal' => $subtotal,
            'shipping' => 4.99,
            'tax' => round($subtotal * 0.08, 2),
            'discount' => 0,
            'total' => round($subtotal + 4.99 + ($subtotal * 0.08), 2),
            'shipping_address' => [
                'line1' => fake()->streetAddress(),
                'city' => fake()->city(),
                'state' => fake()->state(),
                'postal_code' => fake()->postcode(),
                'country' => 'US',
            ],
            'billing_address' => [
                'line1' => fake()->streetAddress(),
                'city' => fake()->city(),
                'state' => fake()->state(),
                'postal_code' => fake()->postcode(),
                'country' => 'US',
            ],
            'shipping_method' => 'standard',
            'payment_method' => 'card',
            'payment_status' => fake()->randomElement(['paid', 'pending']),
            'paid_at' => now(),
        ];
    }
}
