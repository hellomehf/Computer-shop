<?php

use App\Http\Controllers\AddressController;
use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\CouponController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\NewsletterController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\WishlistController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    Route::get('home', [HomeController::class, 'index']);
    Route::get('categories', [CategoryController::class, 'index']);
    Route::get('categories/{category}', [CategoryController::class, 'show']);

    Route::get('products', [ProductController::class, 'index']);
    Route::get('products/{slug}', [ProductController::class, 'show']);
    Route::get('products/{product}/related', [ProductController::class, 'related']);

    Route::post('newsletter', [NewsletterController::class, 'store']);

    Route::get('coupons/{code}', [CouponController::class, 'validate']);

    // ---------- Auth ----------
    Route::post('auth/register', [AuthController::class, 'register']);
    Route::post('auth/login', [AuthController::class, 'login']);
    Route::post('auth/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('auth/reset-password', [AuthController::class, 'resetPassword']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('auth/logout', [AuthController::class, 'logout']);
        Route::get('auth/user', [AuthController::class, 'user']);
        Route::post('auth/email/verification-notification', [AuthController::class, 'sendEmailVerificationNotification']);
        Route::post('auth/email/verify/{id}/{hash}', [AuthController::class, 'verifyEmail']);

        Route::patch('account/profile', [ProfileController::class, 'update']);
        Route::patch('account/password', [ProfileController::class, 'password']);

        Route::get('account/orders', [OrderController::class, 'index']);
        Route::get('account/orders/{order:order_number}', [OrderController::class, 'show']);
        Route::post('account/orders/{order:order_number}/reorder', [OrderController::class, 'reorder']);

        Route::get('account/addresses', [AddressController::class, 'index']);
        Route::post('account/addresses', [AddressController::class, 'store']);
        Route::patch('account/addresses/{address}', [AddressController::class, 'update']);
        Route::delete('account/addresses/{address}', [AddressController::class, 'destroy']);
        Route::patch('account/addresses/{address}/default', [AddressController::class, 'setDefault']);

        Route::get('wishlist', [WishlistController::class, 'index']);
        Route::post('wishlist', [WishlistController::class, 'store']);
        Route::delete('wishlist/{product:id}', [WishlistController::class, 'destroy']);

        Route::post('products/{slug}/reviews', [ReviewController::class, 'store']);

        Route::post('cart/merge', [CartController::class, 'merge']);
        Route::post('checkout', [CheckoutController::class, 'store']);
    });

    // ---------- Cart (guest or auth) ----------
    Route::get('cart', [CartController::class, 'index']);
    Route::post('cart/items', [CartController::class, 'storeItem']);
    Route::patch('cart/items/{item}', [CartController::class, 'updateItem']);
    Route::delete('cart/items/{item}', [CartController::class, 'destroyItem']);
    Route::delete('cart', [CartController::class, 'clear']);

    // ---------- Admin ----------
    Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
        Route::get('dashboard', [DashboardController::class, 'index']);

        Route::get('products', [App\Http\Controllers\Admin\ProductController::class, 'index']);
        Route::post('products', [App\Http\Controllers\Admin\ProductController::class, 'store']);
        Route::get('products/{product:id}', [App\Http\Controllers\Admin\ProductController::class, 'show']);
        Route::put('products/{product:id}', [App\Http\Controllers\Admin\ProductController::class, 'update']);
        Route::delete('products/{product:id}', [App\Http\Controllers\Admin\ProductController::class, 'destroy']);
        Route::post('products/{product:id}/images', [App\Http\Controllers\Admin\ProductController::class, 'uploadImage']);
        Route::delete('products/images/{image}', [App\Http\Controllers\Admin\ProductController::class, 'deleteImage']);

        Route::get('categories', [App\Http\Controllers\Admin\CategoryController::class, 'index']);
        Route::post('categories', [App\Http\Controllers\Admin\CategoryController::class, 'store']);
        Route::get('categories/{category:id}', [App\Http\Controllers\Admin\CategoryController::class, 'show']);
        Route::put('categories/{category:id}', [App\Http\Controllers\Admin\CategoryController::class, 'update']);
        Route::delete('categories/{category:id}', [App\Http\Controllers\Admin\CategoryController::class, 'destroy']);

        Route::get('orders', [App\Http\Controllers\Admin\OrderController::class, 'index']);
        Route::get('orders/{order}', [App\Http\Controllers\Admin\OrderController::class, 'show']);
        Route::patch('orders/{order}/status', [App\Http\Controllers\Admin\OrderController::class, 'updateStatus']);
        Route::post('orders/{order}/refund', [App\Http\Controllers\Admin\OrderController::class, 'refund']);

        Route::get('customers', [CustomerController::class, 'index']);
        Route::get('customers/{user}', [CustomerController::class, 'show']);

        Route::get('coupons', [App\Http\Controllers\Admin\CouponController::class, 'index']);
        Route::post('coupons', [App\Http\Controllers\Admin\CouponController::class, 'store']);
        Route::get('coupons/{coupon}', [App\Http\Controllers\Admin\CouponController::class, 'show']);
        Route::put('coupons/{coupon}', [App\Http\Controllers\Admin\CouponController::class, 'update']);
        Route::delete('coupons/{coupon}', [App\Http\Controllers\Admin\CouponController::class, 'destroy']);

        Route::get('reports/sales', [ReportController::class, 'sales']);
        Route::get('reports/top-products', [ReportController::class, 'topProducts']);
    });
});
