<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreCouponRequest;
use App\Http\Requests\Admin\UpdateCouponRequest;
use App\Http\Resources\CouponResource;
use App\Models\Coupon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CouponController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        return CouponResource::collection(
            Coupon::orderByDesc('created_at')->get()
        );
    }

    public function store(StoreCouponRequest $request): JsonResponse
    {
        $coupon = Coupon::create(array_merge($request->validated(), [
            'is_active' => $request->boolean('is_active', true),
        ]));

        return response()->json([
            'message' => 'Coupon created.',
            'coupon' => new CouponResource($coupon),
        ], 201);
    }

    public function show(Coupon $coupon): CouponResource
    {
        return new CouponResource($coupon);
    }

    public function update(UpdateCouponRequest $request, Coupon $coupon): JsonResponse
    {
        $coupon->update($request->validated());

        return response()->json([
            'message' => 'Coupon updated.',
            'coupon' => new CouponResource($coupon),
        ]);
    }

    public function destroy(Coupon $coupon): JsonResponse
    {
        $coupon->delete();

        return response()->json(['message' => 'Coupon deleted.']);
    }
}
