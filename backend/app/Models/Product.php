<?php

namespace App\Models;

use Database\Factories\ProductFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Product extends Model
{
    /** @use HasFactory<ProductFactory> */
    use HasFactory;

    public const STATUS_ACTIVE = 'active';

    public const STATUS_DRAFT = 'draft';

    public const STATUS_ARCHIVED = 'archived';

    public const BADGES = ['NEW', 'HOT', 'LIMITED'];

    protected $fillable = [
        'name',
        'slug',
        'description',
        'price',
        'sku',
        'stock_quantity',
        'category_id',
        'thumbnail_icon',
        'image',
        'badge',
        'rating_avg',
        'rating_count',
        'specs',
        'is_featured',
        'is_best_seller',
        'status',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'rating_avg' => 'decimal:2',
        'specs' => 'array',
        'is_featured' => 'boolean',
        'is_best_seller' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::creating(function (Product $product) {
            $product->slug = $product->slug ?: static::uniqueSlug(Str::slug($product->name));
            $product->sku = $product->sku ?: static::uniqueSku($product);
        });

        static::updating(function (Product $product) {
            if (blank($product->sku)) {
                $product->sku = static::uniqueSku($product);
            }
        });
    }

    public static function uniqueSlug(string $slug): string
    {
        $base = $slug;
        $i = 2;

        while (static::where('slug', $slug)->exists()) {
            $slug = $base.'-'.$i++;
        }

        return $slug;
    }

    public static function uniqueSku(Product $product): string
    {
        $prefix = strtoupper(Str::substr($product->category?->name ?? 'PRD', 0, 3));

        $i = 1;

        while (static::where('sku', sprintf('%s-%03d', $prefix, $i))->exists()) {
            $i++;
        }

        return sprintf('%s-%03d', $prefix, $i);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_ACTIVE);
    }

    public function scopeInStock(Builder $query): Builder
    {
        return $query->where('stock_quantity', '>', 0);
    }

    public function scopeByCategory(Builder $query, string $slug): Builder
    {
        return $query->whereHas('category', function (Builder $q) use ($slug) {
            $q->where('slug', $slug)->orWhere('parent_id', Category::where('slug', $slug)->value('id'));
        });
    }

    public function scopeFeatured(Builder $query): Builder
    {
        return $query->where('is_featured', true);
    }

    public function scopeBestSellers(Builder $query): Builder
    {
        return $query->where('is_best_seller', true);
    }

    public function scopeSearch(Builder $query, ?string $term): Builder
    {
        return $query->when($term, fn (Builder $q) => $q->where(
            fn (Builder $inner) => $inner
                ->where('name', 'like', "%{$term}%")
                ->orWhere('description', 'like', "%{$term}%")
                ->orWhere('sku', 'like', "%{$term}%")
        ));
    }

    public function scopeFilterByPrice(Builder $query, ?float $min, ?float $max): Builder
    {
        return $query->when($min !== null, fn (Builder $q) => $q->where('price', '>=', $min))
            ->when($max !== null, fn (Builder $q) => $q->where('price', '<=', $max));
    }

    public function scopeSort(Builder $query, ?string $sort): Builder
    {
        return match ($sort) {
            'price_asc' => $query->orderBy('price'),
            'price_desc' => $query->orderByDesc('price'),
            'rating' => $query->orderByDesc('rating_avg')->orderByDesc('rating_count'),
            'newest' => $query->orderByDesc('created_at'),
            default => $query->orderBy('name'),
        };
    }

    public function hasLowStock(): bool
    {
        return $this->stock_quantity <= 5;
    }
}
