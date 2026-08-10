<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Unique;

class UpdateCouponRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('coupon')?->id ?? $this->route('coupon');

        return [
            'code' => ['sometimes', 'string', 'max:40', (new Unique('coupons', 'code'))->ignore($id)],
            'discount_type' => ['sometimes', 'string', 'in:percent,fixed'],
            'discount_value' => ['sometimes', 'numeric', 'min:0.01'],
            'expires_at' => ['nullable', 'date', 'after:now'],
            'usage_limit' => ['nullable', 'integer', 'min:1'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
