<?php

namespace App\Http\Controllers;

use App\Http\Requests\CheckoutRequest;
use App\Http\Resources\OrderResource;
use App\Mail\OrderConfirmation;
use App\Models\Cart;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class CheckoutController extends Controller
{
    public function store(CheckoutRequest $request): JsonResponse
    {
        $cart = $this->resolveCart($request);
        $cart->load('items.product.category');

        if ($cart->items->isEmpty()) {
            return response()->json(['message' => 'Your cart is empty.'], 422);
        }

        $subtotal = $cart->items->sum(fn ($item) => $item->lineTotal());

        $coupon = null;
        $discount = 0;
        if ($request->filled('coupon_code')) {
            $coupon = Coupon::where('code', $request->string('coupon_code'))->first();
            if (! $coupon || ! $coupon->isValid()) {
                return response()->json(['message' => 'Invalid or expired coupon code.'], 422);
            }
            $discount = $coupon->discountFor($subtotal);
        }

        $shippingCost = $this->shippingCost($request->string('shipping_method'), $subtotal - $discount);
        $tax = round(($subtotal - $discount) * 0.08, 2);
        $total = round($subtotal - $discount + $shippingCost + $tax, 2);

        $billingAddress = $request->boolean('billing_same_as_shipping')
            ? $request->input('shipping_address')
            : $request->input('billing_address', $request->input('shipping_address'));

        $order = DB::transaction(function () use ($request, $cart, $subtotal, $shippingCost, $tax, $discount, $total, $coupon, $billingAddress) {
            $order = Order::create([
                'user_id' => $request->user()?->id,
                'status' => Order::STATUS_PAID,
                'subtotal' => $subtotal,
                'shipping' => $shippingCost,
                'tax' => $tax,
                'discount' => $discount,
                'total' => $total,
                'shipping_address' => $request->input('shipping_address'),
                'billing_address' => $billingAddress,
                'shipping_method' => $request->string('shipping_method'),
                'payment_method' => $request->string('payment_method'),
                'payment_status' => Order::PAYMENT_PAID,
                'transaction_id' => $this->mockPayment($request),
                'coupon_id' => $coupon?->id,
                'paid_at' => now(),
            ]);

            foreach ($cart->items as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item->product_id,
                    'product_name' => $item->product->name,
                    'unit_price' => $item->unit_price,
                    'quantity' => $item->quantity,
                    'thumbnail_icon' => $item->product->thumbnail_icon,
                    'image' => $item->product->image,
                    'category_name' => $item->product->category?->name,
                ]);

                $item->product->decrement('stock_quantity', $item->quantity);
            }

            if ($coupon) {
                $coupon->increment('used_count');
            }

            $cart->items()->delete();

            return $order;
        });

        $order->load('items');

        if ($order->user) {
            Mail::to($order->user)->queue(new OrderConfirmation($order));
        }

        return response()->json([
            'message' => 'Order placed successfully!',
            'order' => new OrderResource($order),
        ], 201);
    }

    private function shippingCost(string $method, float $afterDiscount): float
    {
        return match ($method) {
            'express' => 12.99,
            default => $afterDiscount >= 75 ? 0 : 4.99,
        };
    }

    private function mockPayment(CheckoutRequest $request): ?string
    {
        if ($request->filled('payment_token')) {
            return 'pm_'.strtolower(Str::random(16));
        }

        return null;
    }

    private function resolveCart(CheckoutRequest $request): Cart
    {
        if ($request->user()) {
            return Cart::firstOrCreate(['user_id' => $request->user()->id]);
        }

        $token = $request->header('X-Cart-Token');

        abort_unless($token, 422, 'A cart token is required.');

        return Cart::where('session_token', $token)->firstOrFail();
    }
}
