<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $today = now()->startOfDay();

        $revenueToday = Order::where('payment_status', 'paid')
            ->where('created_at', '>=', $today)
            ->sum('total');

        $revenueMonth = Order::where('payment_status', 'paid')
            ->where('created_at', '>=', now()->startOfMonth())
            ->sum('total');

        $ordersCount = Order::count();
        $pendingOrders = Order::where('status', 'pending')->count();

        $productsCount = Product::count();
        $lowStock = Product::where('status', 'active')->where('stock_quantity', '<=', 5)->count();

        $customersCount = User::where('role', 'customer')->count();

        $recentOrders = Order::with('items')->latest()->take(5)->get();
        $recentCustomers = User::where('role', 'customer')->latest()->take(5)->get(['id', 'name', 'email', 'created_at']);

        return response()->json([
            'cards' => [
                'revenue_today' => round((float) $revenueToday, 2),
                'revenue_month' => round((float) $revenueMonth, 2),
                'orders_count' => $ordersCount,
                'pending_orders' => $pendingOrders,
                'products_count' => $productsCount,
                'low_stock' => $lowStock,
                'customers_count' => $customersCount,
            ],
            'recent_orders' => OrderResource::collection($recentOrders),
            'recent_customers' => $recentCustomers,
        ]);
    }
}
