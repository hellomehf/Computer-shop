<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreProductRequest;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $products = Product::query()
            ->with('category')
            ->withCount('reviews')
            ->when($request->filled('search'), fn ($q) => $q->search($request->string('search')))
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->when($request->filled('category_id'), fn ($q) => $q->where('category_id', $request->integer('category_id')))
            ->orderByDesc('updated_at')
            ->paginate($request->integer('per_page', 15))
            ->withQueryString();

        return ProductResource::collection($products);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['is_featured'] = $request->boolean('is_featured', false);
        $data['is_best_seller'] = $request->boolean('is_best_seller', false);
        $data['status'] = $data['status'] ?? 'active';
        $data['badge'] = $data['badge'] ?? null;
        $data['specs'] = $this->normalizeSpecs($request);
        unset($data['image']);

        $product = Product::create($data);

        $this->syncImage($product, $request);

        foreach ($request->input('images', []) as $index => $url) {
            if ($url) {
                $product->images()->create(['url' => $url, 'sort_order' => $index]);
            }
        }

        $product->load('category', 'images');

        return response()->json([
            'message' => 'Product created.',
            'product' => (new ProductResource($product))->additional(['detail' => true]),
        ], 201);
    }

    public function show(Product $product): ProductResource
    {
        $product->load('category', 'images');

        return (new ProductResource($product))->additional(['detail' => true]);
    }

    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $data = $request->validated();

        if (array_key_exists('is_featured', $data)) {
            $data['is_featured'] = $request->boolean('is_featured');
        }

        if (array_key_exists('is_best_seller', $data)) {
            $data['is_best_seller'] = $request->boolean('is_best_seller');
        }

        unset($data['image'], $data['remove_image']);

        if ($request->has('specs')) {
            $data['specs'] = $this->normalizeSpecs($request);
        }

        $product->update($data);

        $this->syncImage($product, $request);

        $product->load('category', 'images');

        return response()->json([
            'message' => 'Product updated.',
            'product' => (new ProductResource($product))->additional(['detail' => true]),
        ]);
    }

    public function destroy(Product $product): JsonResponse
    {
        try {
            $this->deleteStoredImage($product);
            $product->delete();

            return response()->json(['message' => 'Product deleted.']);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Cannot delete this product because it is referenced by other records.',
            ], 422);
        }
    }

    public function uploadImage(Request $request, Product $product): JsonResponse
    {
        $request->validate([
            'image' => ['required', 'image', 'mimes:png,jpg,jpeg,gif,webp', 'max:4096'],
        ]);

        /** @var UploadedFile $file */
        $file = $request->file('image');

        $name = $product->slug.'-'.Str::random(6).'.'.$file->getClientOriginalExtension();
        $path = $file->storeAs('products', $name, 'public');

        $image = ProductImage::create([
            'product_id' => $product->id,
            'url' => asset('storage/'.$path),
            'sort_order' => $product->images()->count(),
        ]);

        return response()->json([
            'message' => 'Image uploaded.',
            'image' => $image,
        ], 201);
    }

    public function deleteImage(Request $request, ProductImage $image): JsonResponse
    {
        $image->delete();

        return response()->json(['message' => 'Image removed.']);
    }

    private function normalizeSpecs(Request $request): ?array
    {
        if (! $request->filled('specs')) {
            return null;
        }

        $specs = $request->input('specs');

        if (is_string($specs)) {
            return json_decode($specs, true) ?: null;
        }

        return $specs;
    }

    private function syncImage(Product $product, Request $request): void
    {
        if ($request->boolean('remove_image')) {
            $this->deleteStoredImage($product);
            $product->forceFill(['image' => null])->save();

            return;
        }

        if ($request->hasFile('image')) {
            /** @var UploadedFile $file */
            $file = $request->file('image');
            $name = $product->slug.'-'.Str::random(6).'.'.$file->getClientOriginalExtension();
            $path = $file->storeAs('products', $name, 'public');

            $this->deleteStoredImage($product);
            $product->forceFill(['image' => $path])->save();
        }
    }

    private function deleteStoredImage(Product $product): void
    {
        if ($product->image) {
            Storage::disk('public')->delete($product->image);
        }
    }
}
