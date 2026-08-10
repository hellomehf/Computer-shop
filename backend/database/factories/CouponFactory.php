<?php

namespace Database\Factories;

use App\Models\Coupon;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Coupon>
 */
class CouponFactory extends Factory
{
    protected $model = Coupon::class;

    public function definition(): array
    {
        return [
            'code' => strtoupper(fake()->unique()->lexify('PIXEL-????')),
            'discount_type' => fake()->randomElement(['percent', 'fixed']),
            'discount_value' => fn (array $attrs) => $attrs['discount_type'] === 'percent'
                ? fake()->numberBetween(5, 40)
                : fake()->numberBetween(5, 25),
            'expires_at' => now()->addDays(fake()->numberBetween(7, 60)),
            'usage_limit' => fake()->optional()->numberBetween(50, 500),
            'used_count' => 0,
            'is_active' => true,
        ];
    }
}
