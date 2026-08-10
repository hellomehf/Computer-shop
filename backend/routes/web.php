<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('password/reset/{token}', function (string $token, Request $request) {
    $url = config('app.frontend_url').'/reset-password?'.http_build_query([
        'token' => $token,
        'email' => $request->string('email')->toString(),
    ]);

    return redirect()->away($url);
})->name('password.reset');
