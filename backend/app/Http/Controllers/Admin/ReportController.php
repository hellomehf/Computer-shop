<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function sales(Request $request): JsonResponse
    {
        $days = $request->integer('days', 30);

        $from = now()->subDays($days - 1)->startOfDay();

        $orders = Order::where('payment_status', 'paid')
            ->where('created_at', '>=', $from)
            ->get(['total', 'created_at']);

        $daily = [];
        foreach ($orders as $order) {
            $date = $order->created_at->toDateString();
            $daily[$date] = ($daily[$date] ?? 0) + (float) $order->total;
        }

        $series = [];
        for ($i = $days - 1; $i >= 0; $i--) {
            $date = now()->subDays($i)->toDateString();
            $series[] = [
                'date' => $date,
                'revenue' => round($daily[$date] ?? 0, 2),
            ];
        }

        return response()->json([
            'days' => $days,
            'total_revenue' => round($orders->sum('total'), 2),
            'orders_count' => $orders->count(),
            'average_order_value' => $orders->isEmpty() ? 0 : round($orders->avg('total'), 2),
            'series' => $series,
        ]);
    }

    public function topProducts(Request $request): JsonResponse
    {
        $days = $request->integer('days', 30);

        $items = OrderItem::query()
            ->whereHas('order', function ($q) use ($days) {
                $q->where('payment_status', 'paid')
                    ->where('created_at', '>=', now()->subDays($days)->startOfDay());
            })
            ->selectRaw('product_id, product_name, thumbnail_icon, SUM(quantity) as total_quantity, SUM(quantity * unit_price) as total_revenue')
            ->groupBy('product_id', 'product_name', 'thumbnail_icon')
            ->orderByDesc('total_revenue')
            ->limit($request->integer('limit', 10))
            ->get();

        return response()->json([
            'top_products' => $items->map(fn ($item) => [
                'product_id' => $item->product_id,
                'name' => $item->product_name,
                'thumbnail_icon' => $item->thumbnail_icon,
                'total_quantity' => (int) $item->total_quantity,
                'total_revenue' => round((float) $item->total_revenue, 2),
            ]),
        ]);
    }
}
