<?php

namespace Database\Seeders;

use App\Models\Address;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedUsers();
        $this->seedCatalog();
        $this->seedCoupons();
        $this->seedOrdersAndReviews();
    }

    private function seedUsers(): void
    {
        User::factory()->admin()->create([
            'name' => 'Pixel Admin',
            'email' => 'admin@pixeltech.dev',
        ]);

        User::factory()->staff()->create([
            'name' => 'Staff User',
            'email' => 'staff@pixeltech.dev',
        ]);

        User::factory()->create([
            'name' => 'Jamie Customer',
            'email' => 'customer@pixeltech.dev',
        ]);

        User::factory(15)->create();
    }

    private function seedCatalog(): void
    {
        $categories = [
            ['name' => 'Mechanical Keyboards', 'slug' => 'keyboards', 'icon' => '⌨'],
            ['name' => 'Gaming Mouse', 'slug' => 'mice', 'icon' => '🖱'],
            ['name' => 'Headsets', 'slug' => 'headsets', 'icon' => '🎧'],
            ['name' => 'Monitors', 'slug' => 'monitors', 'icon' => '💻'],
            ['name' => 'Mouse Pads', 'slug' => 'mouse-pads', 'icon' => '🖥'],
            ['name' => 'USB Hubs', 'slug' => 'usb-hubs', 'icon' => '🔌'],
            ['name' => 'SSD Drives', 'slug' => 'ssd-drives', 'icon' => '💾'],
            ['name' => 'Chargers', 'slug' => 'chargers', 'icon' => '⚡'],
        ];

        foreach ($categories as $cat) {
            Category::create($cat);
        }

        $bySlug = fn (string $slug) => Category::where('slug', $slug)->first()->id;

        $products = [
            // ---------- Keyboards ----------
            ['Retro RGB Keyboard', 'keyboards', 79.99, 42, '⌨️', 'HOT', 4.8, 214, true, true],
            ['8-Bit Keyboard v2', 'keyboards', 84.99, 18, '⌨️', 'HOT', 4.9, 156, false, true],
            ['Pixel Click TKL', 'keyboards', 64.99, 61, '⌨️', 'NEW', 4.6, 89, false, false],
            ['CRT Green Switch Board', 'keyboards', 99.99, 7, '⌨️', 'LIMITED', 4.7, 44, true, false],
            ['DOS 60% Compact', 'keyboards', 54.99, 33, '⌨️', null, 4.4, 67, false, false],
            ['Win95 Full Size', 'keyboards', 74.99, 25, '⌨️', null, 4.5, 51, false, false],
            ['Arcade Macro Pad', 'keyboards', 39.99, 12, '⌨️', 'NEW', 4.3, 22, false, false],
            ['Retro Typewriter Keys', 'keyboards', 89.99, 9, '⌨️', 'LIMITED', 4.8, 73, true, false],
            // ---------- Mice ----------
            ['Cyber Mouse Pro', 'mice', 49.99, 88, '🖱️', 'NEW', 4.7, 183, true, true],
            ['Neon Wheel Mouse', 'mice', 39.99, 55, '🖱️', 'NEW', 4.4, 97, false, true],
            ['Trackball 95', 'mice', 59.99, 14, '🖱️', 'LIMITED', 4.6, 61, false, false],
            ['8-Bit Ergo Wireless', 'mice', 44.99, 72, '🖱️', null, 4.5, 118, false, false],
            ['Turbo Mouse 3000', 'mice', 34.99, 40, '🖱️', null, 4.2, 45, false, false],
            // ---------- Headsets ----------
            ['PixelSound Headset', 'headsets', 89.99, 21, '🎧', 'LIMITED', 4.9, 142, true, true],
            ['ArcadeSound Max', 'headsets', 99.99, 16, '🎧', 'LIMITED', 4.8, 88, false, true],
            ['Dial-Up Comfort Pro', 'headsets', 69.99, 47, '🎧', 'NEW', 4.6, 54, false, false],
            ['StaticFree Wireless', 'headsets', 79.99, 30, '🎧', null, 4.5, 67, false, false],
            ['Modem Beep Mic Set', 'headsets', 49.99, 5, '🎧', 'HOT', 4.3, 39, false, false],
            // ---------- Monitors ----------
            ['CRT-Style Monitor', 'monitors', 219.99, 11, '💻', 'HOT', 4.8, 96, true, true],
            ['TubeGlow 24"', 'monitors', 189.99, 26, '💻', null, 4.6, 71, false, false],
            ['Flicker-Free 27"', 'monitors', 249.99, 19, '💻', 'NEW', 4.7, 63, false, false],
            ['RetroScan Ultrawide', 'monitors', 329.99, 8, '💻', 'LIMITED', 4.9, 41, true, false],
            // ---------- Mouse Pads ----------
            ['Gaming Mousepad XL', 'mouse-pads', 19.99, 130, '🖥️', 'NEW', 4.7, 205, true, true],
            ['Grid Desk Mat 9000', 'mouse-pads', 24.99, 92, '🖥️', null, 4.5, 88, false, false],
            ['CRT Bezel Pad', 'mouse-pads', 14.99, 6, '🖥️', 'HOT', 4.4, 57, false, false],
            // ---------- USB Hubs ----------
            ['Retro USB Hub', 'usb-hubs', 24.99, 76, '🔌', null, 4.4, 134, true, false],
            ['Parallel Port 7-in-1', 'usb-hubs', 34.99, 41, '🔌', 'NEW', 4.6, 62, false, false],
            ['USB-C Dock', 'usb-hubs', 59.99, 28, '🔌', null, 4.7, 91, true, false],
            ['Floppy 4-Port Slim', 'usb-hubs', 19.99, 15, '🔌', 'HOT', 4.2, 47, false, false],
            // ---------- SSD Drives ----------
            ['Turbo SSD 1TB', 'ssd-drives', 74.99, 57, '💾', 'NEW', 4.8, 168, true, true],
            ['Win95 Archive 512GB', 'ssd-drives', 49.99, 63, '💾', null, 4.6, 74, false, false],
            ['Boot Drive 2TB', 'ssd-drives', 119.99, 24, '💾', null, 4.7, 52, false, false],
            ['Floppy Faster NVMe', 'ssd-drives', 89.99, 10, '💾', 'LIMITED', 4.9, 39, true, false],
            ['DiskCache USB Stick', 'ssd-drives', 14.99, 84, '💾', null, 4.1, 33, false, false],
            // ---------- Chargers ----------
            ['PixelCharge 65W', 'chargers', 29.99, 95, '⚡', null, 4.5, 147, true, false],
            ['USB-A Wall Brick', 'chargers', 19.99, 112, '⚡', null, 4.3, 61, false, false],
            ['Dual Port Turbo Dock', 'chargers', 24.99, 38, '⚡', 'NEW', 4.4, 43, false, false],
            ['GaN 100W Fast Charge', 'chargers', 39.99, 29, '⚡', 'HOT', 4.7, 86, true, true],
            ['Car Adapter 95', 'chargers', 16.99, 4, '⚡', 'LIMITED', 4.2, 28, false, false],
            ['Power Strip Classic', 'chargers', 27.99, 66, '⚡', null, 4.5, 54, false, false],
        ];

        foreach ($products as [$name, $category, $price, $stock, $icon, $badge, $rating, $count, $featured, $best]) {
            Product::create([
                'name' => $name,
                'slug' => Str::slug($name),
                'description' => $this->descriptionFor($name),
                'price' => $price,
                'stock_quantity' => $stock,
                'category_id' => $bySlug($category),
                'thumbnail_icon' => $icon,
                'badge' => $badge,
                'rating_avg' => $rating,
                'rating_count' => $count,
                'specs' => $this->specsFor($category),
                'is_featured' => $featured,
                'is_best_seller' => $best,
                'status' => 'active',
            ]);
        }

        Product::factory(10)->featured()->create([
            'category_id' => fn () => $bySlug(['keyboards', 'mice', 'headsets', 'ssd-drives'][random_int(0, 3)]),
        ]);
    }

    private function seedCoupons(): void
    {
        Coupon::create([
            'code' => 'PIXEL10',
            'discount_type' => 'percent',
            'discount_value' => 10,
            'expires_at' => now()->addMonths(2),
            'usage_limit' => 500,
            'is_active' => true,
        ]);

        Coupon::create([
            'code' => 'FLASH20',
            'discount_type' => 'percent',
            'discount_value' => 20,
            'expires_at' => now()->addDays(14),
            'usage_limit' => 250,
            'is_active' => true,
        ]);

        Coupon::create([
            'code' => 'SAVE5',
            'discount_type' => 'fixed',
            'discount_value' => 5,
            'expires_at' => now()->addMonths(1),
            'usage_limit' => null,
            'is_active' => true,
        ]);

        Coupon::factory(4)->create();
    }

    private function seedOrdersAndReviews(): void
    {
        $users = User::where('role', 'customer')->get();
        $products = Product::all();

        foreach ($users->take(6) as $user) {
            Address::factory()->create(['user_id' => $user->id, 'is_default' => true]);
            Address::factory()->create(['user_id' => $user->id]);

            $orderCount = random_int(1, 3);
            for ($o = 0; $o < $orderCount; $o++) {
                $items = $products->random(random_int(1, 4));
                $subtotal = $items->sum('price');
                $shipping = $subtotal > 75 ? 0 : 4.99;
                $tax = round($subtotal * 0.08, 2);

                $order = Order::create([
                    'user_id' => $user->id,
                    'status' => ['processing', 'shipped', 'delivered', 'delivered', 'paid'][random_int(0, 4)],
                    'subtotal' => $subtotal,
                    'shipping' => $shipping,
                    'tax' => $tax,
                    'discount' => 0,
                    'total' => round($subtotal + $shipping + $tax, 2),
                    'shipping_address' => [
                        'line1' => $user->addresses->first()->line1,
                        'city' => $user->addresses->first()->city,
                        'state' => $user->addresses->first()->state,
                        'postal_code' => $user->addresses->first()->postal_code,
                        'country' => 'US',
                    ],
                    'billing_address' => [
                        'line1' => $user->addresses->first()->line1,
                        'city' => $user->addresses->first()->city,
                        'state' => $user->addresses->first()->state,
                        'postal_code' => $user->addresses->first()->postal_code,
                        'country' => 'US',
                    ],
                    'shipping_method' => random_int(0, 1) ? 'standard' : 'express',
                    'payment_method' => 'card',
                    'payment_status' => 'paid',
                    'paid_at' => now()->subDays(random_int(1, 60)),
                ]);

                foreach ($items as $product) {
                    OrderItem::create([
                        'order_id' => $order->id,
                        'product_id' => $product->id,
                        'product_name' => $product->name,
                        'unit_price' => $product->price,
                        'quantity' => random_int(1, 3),
                        'thumbnail_icon' => $product->thumbnail_icon,
                    ]);
                }
            }
        }

        foreach ($products->take(40) as $product) {
            $reviewers = $users->random(min(3, $users->count()));
            foreach ($reviewers as $reviewer) {
                Review::factory()->create([
                    'product_id' => $product->id,
                    'user_id' => $reviewer->id,
                ]);
            }
        }
    }

    private function descriptionFor(string $name): string
    {
        return "The {$name} pairs vintage-software energy with modern hardware guts. Built for long sessions, "
            .'wired like it means it, and finished with the kind of click you remember from your first desktop.'
            .' Covers every desk in your setup — and looks right at home next to a CRT.';
    }

    private function specsFor(string $category): array
    {
        return match ($category) {
            'keyboards' => [
                'switch' => 'Tactile 8-bit switches',
                'layout' => 'TKL / Full / 60%',
                'connectivity' => 'USB-C wired',
                'warranty' => '2-Year',
            ],
            'mice' => [
                'sensor' => 'Retro Optical 8K',
                'buttons' => '7 programmable',
                'connectivity' => 'Wireless 2.4GHz / USB',
                'warranty' => '2-Year',
            ],
            'headsets' => [
                'driver' => '50mm pixel drivers',
                'microphone' => 'Noise-gate mic',
                'connectivity' => '3.5mm / USB',
                'warranty' => '2-Year',
            ],
            'monitors' => [
                'panel' => 'IPS',
                'refresh' => '144Hz',
                'resolution' => '2560x1440',
                'warranty' => '2-Year',
            ],
            'mouse-pads' => [
                'size' => '900x400mm',
                'material' => 'Cloth microweave',
                'base' => 'Non-slip rubber',
                'warranty' => 'Lifetime',
            ],
            'usb-hubs' => [
                'ports' => '7x USB, 1x USB-C',
                'power' => 'Pass-through 100W',
                'data' => '10Gbps',
                'warranty' => '2-Year',
            ],
            'ssd-drives' => [
                'interface' => 'NVMe M.2',
                'read' => '3500 MB/s',
                'endurance' => '600 TBW',
                'warranty' => '5-Year',
            ],
            'chargers' => [
                'power' => '65W GaN',
                'ports' => '2x USB-C, 1x USB-A',
                'protocol' => 'PD 3.0 / QC 4+',
                'warranty' => '2-Year',
            ],
        };
    }
}
