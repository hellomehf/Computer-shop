<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class OrderController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $orders = Order::query()
            ->with('items', 'user')
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->when($request->filled('search'), function ($q) use ($request) {
                $term = $request->string('search');
                $q->where(fn ($inner) => $inner
                    ->where('order_number', 'like', "%{$term}%")
                    ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$term}%")->orWhere('email', 'like', "%{$term}%")));
            })
            ->when($request->boolean('paid_only'), fn ($q) => $q->where('payment_status', 'paid'))
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 15))
            ->withQueryString();

        return OrderResource::collection($orders);
    }

    public function show(Order $order): OrderResource
    {
        $order->load('items', 'user', 'coupon');

        return new OrderResource($order);
    }

    public function updateStatus(UpdateOrderStatusRequest $request, Order $order): JsonResponse
    {
        $status = (string) $request->string('status');

        $timestamps = [
            Order::STATUS_SHIPPED => ['shipped_at' => now()],
            Order::STATUS_DELIVERED => ['delivered_at' => now()],
            Order::STATUS_PAID => ['paid_at' => now()],
        ];

        $order->update(array_merge(
            ['status' => $status],
            $timestamps[$status] ?? []
        ));

        if ($status === Order::STATUS_CANCELLED && $order->payment_status === Order::PAYMENT_PAID) {
            $order->update(['payment_status' => Order::PAYMENT_REFUNDED]);
        }

        return response()->json([
            'message' => 'Order status updated.',
            'order' => new OrderResource($order->load('items')),
        ]);
    }

    public function refund(Order $order): JsonResponse
    {
        abort_unless($order->payment_status === Order::PAYMENT_PAID, 422, 'Order has no paid payment to refund.');

        $order->update([
            'payment_status' => Order::PAYMENT_REFUNDED,
            'status' => Order::STATUS_CANCELLED,
        ]);

        return response()->json([
            'message' => 'Order refunded.',
            'order' => new OrderResource($order->load('items')),
        ]);
    }
}
