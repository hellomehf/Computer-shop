<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreReviewRequest;
use App\Http\Resources\ReviewResource;
use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use Illuminate\Http\JsonResponse;

class ReviewController extends Controller
{
    public function store(StoreReviewRequest $request, string $slug): JsonResponse
    {
        $product = Product::active()->where('slug', $slug)->firstOrFail();

        $alreadyReviewed = Review::where('product_id', $product->id)
            ->where('user_id', $request->user()->id)
            ->exists();

        if ($alreadyReviewed) {
            return response()->json(['message' => 'You have already reviewed this product.'], 422);
        }

        $verifiedPurchase = Order::where('user_id', $request->user()->id)
            ->whereHas('items', fn ($q) => $q->where('product_id', $product->id))
            ->whereIn('status', ['paid', 'processing', 'shipped', 'delivered'])
            ->exists();

        $review = Review::create([
            'product_id' => $product->id,
            'user_id' => $request->user()->id,
            'rating' => $request->integer('rating'),
            'comment' => $request->input('comment'),
            'is_verified_purchase' => $verifiedPurchase,
        ]);

        $product->rating_avg = round(Review::where('product_id', $product->id)->avg('rating'), 2);
        $product->rating_count = Review::where('product_id', $product->id)->count();
        $product->save();

        return response()->json([
            'message' => 'Review submitted.',
            'review' => new ReviewResource($review->load('user')),
        ], 201);
    }
}
