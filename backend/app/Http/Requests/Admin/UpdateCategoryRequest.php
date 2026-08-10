<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Unique;

class UpdateCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('category')?->id ?? $this->route('category');

        return [
            'name' => ['sometimes', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', (new Unique('categories', 'slug'))->ignore($id)],
            'icon' => ['nullable', 'string', 'max:20'],
            'parent_id' => ['nullable', 'exists:categories,id', 'not_in:'.$id],
        ];
    }
}
