<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CartResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $items = $this->items;
        $subtotal = $items->sum(fn ($item) => $item->lineTotal());

        return [
            'id' => $this->id,
            'token' => $this->session_token,
            'items_count' => $items->sum('quantity'),
            'items_total' => $items->count(),
            'subtotal' => round($subtotal, 2),
            'shipping' => $subtotal > 0 && $subtotal < 75 ? 4.99 : 0,
            'items' => CartItemResource::collection($items),
        ];
    }
}
