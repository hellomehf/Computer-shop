<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProductResource;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProductController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $products = Product::query()
            ->active()
            ->with('category')
            ->withCount('reviews')
            ->search($request->string('search'))
            ->when($request->filled('category'), function ($query) use ($request) {
                $query->whereHas('category', function ($q) use ($request) {
                    $slug = $request->string('category');
                    $q->where('slug', $slug)
                        ->orWhere('parent_id', Category::where('slug', $slug)->value('id'));
                });
            })
            ->when($request->boolean('featured'), fn ($q) => $q->featured())
            ->when($request->boolean('best_seller'), fn ($q) => $q->bestSellers())
            ->when($request->boolean('in_stock'), fn ($q) => $q->inStock())
            ->when($request->filled('min_rating'), fn ($q) => $q->where('rating_avg', '>=', (float) $request->input('min_rating')))
            ->filterByPrice(
                $request->filled('min_price') ? (float) $request->input('min_price') : null,
                $request->filled('max_price') ? (float) $request->input('max_price') : null,
            )
            ->sort($request->string('sort'))
            ->paginate($request->integer('per_page', 12))
            ->withQueryString();

        return ProductResource::collection($products);
    }

    public function show(string $slug): ProductResource
    {
        $product = Product::active()
            ->with(['category', 'images', 'reviews.user'])
            ->where('slug', $slug)
            ->firstOrFail();

        return (new ProductResource($product))->additional(['detail' => true]);
    }

    public function related(Product $product): AnonymousResourceCollection
    {
        $related = Product::active()
            ->where('category_id', $product->category_id)
            ->whereKeyNot($product->id)
            ->inRandomOrder()
            ->with('category')
            ->limit(4)
            ->get();

        if ($related->isEmpty()) {
            $related = Product::active()->whereKeyNot($product->id)->inRandomOrder()->limit(4)->get();
        }

        return ProductResource::collection($related);
    }
}
