<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        $icons = ['⌨️', '🖱️', '🎧', '💻', '🖥️', '🔌', '💾', '⚡'];

        return [
            'name' => fake()->unique()->words(random_int(2, 4), true),
            'slug' => fn (array $attrs) => Str::slug($attrs['name']),
            'description' => fake()->paragraph(2),
            'price' => fake()->randomFloat(2, 9.99, 329.99),
            'sku' => fn (array $attrs) => 'PT-'.strtoupper(Str::random(8)),
            'stock_quantity' => fake()->numberBetween(0, 120),
            'category_id' => Category::factory(),
            'thumbnail_icon' => fake()->randomElement($icons),
            'badge' => fake()->randomElement([null, null, 'NEW', 'HOT', 'LIMITED']),
            'rating_avg' => fake()->randomFloat(2, 3, 5),
            'rating_count' => fake()->numberBetween(0, 250),
            'specs' => [
                'brand' => fake()->company(),
                'warranty' => '2-Year Warranty',
            ],
            'is_featured' => false,
            'is_best_seller' => false,
            'status' => 'active',
        ];
    }

    public function featured(): static
    {
        return $this->state(fn () => ['is_featured' => true]);
    }

    public function bestSeller(): static
    {
        return $this->state(fn () => ['is_best_seller' => true]);
    }

    public function draft(): static
    {
        return $this->state(fn () => ['status' => 'draft']);
    }

    public function lowStock(): static
    {
        return $this->state(fn () => ['stock_quantity' => fake()->numberBetween(0, 5)]);
    }
}
