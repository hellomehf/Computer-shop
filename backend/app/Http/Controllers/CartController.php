<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCartItemRequest;
use App\Http\Requests\UpdateCartItemRequest;
use App\Http\Resources\CartResource;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CartController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $cart = $this->resolveCart($request);

        $cart->load(['items.product.category']);

        return $this->cartResponse($cart);
    }

    public function storeItem(StoreCartItemRequest $request): JsonResponse
    {
        $cart = $this->resolveCart($request);

        $product = Product::active()->findOrFail($request->input('product_id'));
        $quantity = $request->integer('quantity', 1);

        $item = $cart->items()->where('product_id', $product->id)->first();

        if ($item) {
            $item->update([
                'quantity' => min($item->quantity + $quantity, max($product->stock_quantity, 1)),
                'unit_price' => $product->price,
            ]);
        } else {
            $cart->items()->create([
                'product_id' => $product->id,
                'quantity' => min($quantity, max($product->stock_quantity, 1)),
                'unit_price' => $product->price,
            ]);
        }

        $cart->load(['items.product.category']);

        return $this->cartResponse($cart);
    }

    public function updateItem(UpdateCartItemRequest $request, CartItem $item): JsonResponse
    {
        $this->authorizeCartItem($request, $item);

        $item->update([
            'quantity' => $request->integer('quantity'),
        ]);

        $cart = $item->cart;
        $cart->load(['items.product.category']);

        return $this->cartResponse($cart);
    }

    public function destroyItem(Request $request, CartItem $item): JsonResponse
    {
        $this->authorizeCartItem($request, $item);

        $item->delete();

        $cart = $item->cart;
        $cart->load(['items.product.category']);

        return $this->cartResponse($cart);
    }

    public function merge(Request $request): JsonResponse
    {
        $request->validate([
            'session_token' => ['nullable', 'string', 'max:100'],
        ]);

        $user = $request->user();

        if (! $user) {
            return response()->json(['message' => 'Authentication required.'], 401);
        }

        $userCart = Cart::firstOrCreate(['user_id' => $user->id]);
        $guestCart = $request->filled('session_token')
            ? Cart::where('session_token', $request->string('session_token'))->first()
            : null;

        if ($guestCart && $guestCart->id !== $userCart->id) {
            foreach ($guestCart->items as $guestItem) {
                $existing = $userCart->items()->where('product_id', $guestItem->product_id)->first();

                if ($existing) {
                    $existing->update(['quantity' => $existing->quantity + $guestItem->quantity]);
                } else {
                    $userCart->items()->create([
                        'product_id' => $guestItem->product_id,
                        'quantity' => $guestItem->quantity,
                        'unit_price' => $guestItem->unit_price,
                    ]);
                }
            }

            $guestCart->delete();
        }

        $userCart->load(['items.product.category']);

        return $this->cartResponse($userCart);
    }

    public function clear(Request $request): JsonResponse
    {
        $cart = $this->resolveCart($request);
        $cart->items()->delete();

        return response()->json(['message' => 'Cart cleared.']);
    }

    private function cartResponse(Cart $cart): JsonResponse
    {
        return (new CartResource($cart))->response()->setStatusCode(200);
    }

    private function resolveCart(Request $request): Cart
    {
        if ($request->user('sanctum')) {
            return Cart::firstOrCreate(['user_id' => $request->user('sanctum')->id]);
        }

        $token = $request->header('X-Cart-Token') ?? $request->query('cart_token');

        if ($token) {
            return Cart::firstOrCreate(['session_token' => $token]);
        }

        $token = (string) Str::uuid();
        $cart = Cart::create(['session_token' => $token]);
        $request->headers->set('X-Cart-Token', $token);
        $request->merge(['cart_token' => $token]);

        return $cart;
    }

    private function authorizeCartItem(Request $request, CartItem $item): void
    {
        $owned = $request->user('sanctum')
            ? $item->cart->user_id === $request->user('sanctum')->id
            : $item->cart->session_token !== null && $item->cart->session_token === $request->header('X-Cart-Token');

        abort_unless($owned, 403, 'This cart item does not belong to your cart.');
    }
}
