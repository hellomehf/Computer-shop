<?php

namespace App\Http\Resources;

use App\Support\ImageStorage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $price = (float) $this->price;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->when($this->isDetail(), $this->description),
            'price' => $price,
            'sku' => $this->when($this->isDetail(), $this->sku),
            'stock_quantity' => $this->stock_quantity,
            'in_stock' => $this->stock_quantity > 0,
            'low_stock' => $this->hasLowStock(),
            'thumbnail_icon' => $this->thumbnail_icon,
            'image' => ImageStorage::normalizeImageUrl($this->image),
            'badge' => $this->badge,
            'rating_avg' => (float) $this->rating_avg,
            'rating_count' => $this->rating_count,
            'is_featured' => $this->is_featured,
            'is_best_seller' => $this->is_best_seller,
            'status' => $this->status,
            'specs' => $this->when($this->isDetail(), $this->specs),
            'category' => new CategoryResource($this->whenLoaded('category')),
            'images' => ProductImageResource::collection($this->whenLoaded('images')),
            'reviews' => ReviewResource::collection($this->whenLoaded('reviews')),
            'reviews_summary' => $this->when($this->isDetail() && $this->relationLoaded('reviews'), function () {
                $reviews = $this->reviews;
                $ratings = array_fill(1, 5, 0);

                foreach ($reviews as $review) {
                    $ratings[$review->rating]++;
                }

                return [
                    'total' => $reviews->count(),
                    'distribution' => $ratings,
                ];
            }),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }

    private function isDetail(): bool
    {
        return ($this->additional['detail'] ?? false) === true;
    }
}
