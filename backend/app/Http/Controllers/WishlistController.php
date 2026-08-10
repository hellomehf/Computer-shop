<?php

namespace App\Http\Controllers;

use App\Http\Resources\WishlistResource;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class WishlistController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        return WishlistResource::collection(
            $request->user()->wishlist()->with('product.category')->latest()->get()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'product_id' => ['required', 'exists:products,id'],
        ]);

        $exists = $request->user()->wishlist()->where('product_id', $request->integer('product_id'))->exists();

        if ($exists) {
            return response()->json([
                'message' => 'Already in your wishlist.',
                'wished' => true,
            ]);
        }

        $request->user()->wishlist()->create([
            'product_id' => $request->integer('product_id'),
        ]);

        return response()->json([
            'message' => 'Added to wishlist.',
            'wished' => true,
        ], 201);
    }

    public function destroy(Request $request, Product $product): JsonResponse
    {
        $request->user()->wishlist()->where('product_id', $product->id)->delete();

        return response()->json([
            'message' => 'Removed from wishlist.',
            'wished' => false,
        ]);
    }
}
