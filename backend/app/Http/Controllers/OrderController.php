<?php

namespace App\Http\Controllers;

use App\Http\Resources\OrderResource;
use App\Models\Cart;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class OrderController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $orders = $request->user()
            ->orders()
            ->with('items')
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 10));

        return OrderResource::collection($orders);
    }

    public function show(Request $request, Order $order): OrderResource
    {
        abort_unless($order->user_id === $request->user()->id, 403, 'Not your order.');

        $order->load('items');

        return new OrderResource($order);
    }

    public function reorder(Request $request, Order $order): JsonResponse
    {
        abort_unless($order->user_id === $request->user()->id, 403, 'Not your order.');

        $cart = Cart::firstOrCreate(['user_id' => $request->user()->id]);

        foreach ($order->items as $item) {
            $product = Product::active()->find($item->product_id);

            if (! $product || $product->stock_quantity <= 0) {
                continue;
            }

            $existing = $cart->items()->where('product_id', $product->id)->first();

            if ($existing) {
                $existing->update(['quantity' => $existing->quantity + $item->quantity]);
            } else {
                $cart->items()->create([
                    'product_id' => $product->id,
                    'quantity' => $item->quantity,
                    'unit_price' => $product->price,
                ]);
            }
        }

        return response()->json([
            'message' => 'Items added to your cart.',
            'items_added' => $order->items->count(),
        ]);
    }
}
