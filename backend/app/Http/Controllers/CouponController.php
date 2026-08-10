<?php

namespace App\Http\Controllers;

use App\Http\Resources\CouponResource;
use App\Models\Coupon;
use Illuminate\Http\JsonResponse;

class CouponController extends Controller
{
    public function validate(string $code): JsonResponse
    {
        $coupon = Coupon::where('code', $code)->first();

        if (! $coupon || ! $coupon->isValid()) {
            return response()->json([
                'message' => 'Invalid or expired coupon code.',
                'valid' => false,
            ], 422);
        }

        return response()->json([
            'message' => 'Coupon applied!',
            'valid' => true,
            'coupon' => new CouponResource($coupon),
        ]);
    }
}
