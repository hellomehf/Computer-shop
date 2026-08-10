<?php

namespace App\Http\Controllers;

use App\Http\Requests\NewsletterRequest;
use App\Models\NewsletterSubscriber;
use Illuminate\Http\JsonResponse;

class NewsletterController extends Controller
{
    public function store(NewsletterRequest $request): JsonResponse
    {
        $email = strtolower($request->string('email'));

        $subscriber = NewsletterSubscriber::updateOrCreate(
            ['email' => $email],
            ['subscribed_at' => now()]
        );

        return response()->json([
            'message' => 'Subscribed! Welcome to the Pixel Club.',
            'subscribed' => true,
        ], $subscriber->wasRecentlyCreated ? 201 : 200);
    }
}
