<?php

namespace App\Http\Controllers;

use App\Http\Resources\CategoryResource;
use App\Http\Resources\ProductResource;
use App\Http\Resources\ReviewResource;
use App\Models\Category;
use App\Models\Product;
use App\Models\Review;
use Illuminate\Http\JsonResponse;

class HomeController extends Controller
{
    public function index(): JsonResponse
    {
        $featured = Product::active()
            ->featured()
            ->with('category')
            ->orderByDesc('rating_avg')
            ->take(6)
            ->get();

        $bestSellers = Product::active()
            ->bestSellers()
            ->with('category')
            ->orderByDesc('rating_count')
            ->take(10)
            ->get();

        $newArrivals = Product::active()
            ->with('category')
            ->latest()
            ->take(4)
            ->get();

        $reviews = Review::with('user')
            ->latest()
            ->take(3)
            ->get();

        return response()->json([
            'categories' => CategoryResource::collection(
                Category::withCount('products')->orderBy('name')->get()
            ),
            'featured' => ProductResource::collection($featured),
            'best_sellers' => ProductResource::collection($bestSellers),
            'new_arrivals' => ProductResource::collection($newArrivals),
            'testimonials' => ReviewResource::collection($reviews),
        ]);
    }
}
