<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'product_id' => $this->product_id,
            'product_name' => $this->product_name,
            'unit_price' => (float) $this->unit_price,
            'quantity' => $this->quantity,
            'line_total' => round($this->quantity * (float) $this->unit_price, 2),
            'thumbnail_icon' => $this->thumbnail_icon,
            'image' => $this->image ? asset('storage/'.$this->image) : null,
            'category_name' => $this->category_name,
        ];
    }
}
