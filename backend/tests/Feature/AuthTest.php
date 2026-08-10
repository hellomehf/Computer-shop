<?php

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Laravel\Sanctum\Sanctum;

it('registers a new customer and returns a token', function () {
    $response = $this->postJson('/api/v1/auth/register', [
        'name' => 'New Shopper',
        'email' => 'new@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $response->assertStatus(201)
        ->assertJsonPath('user.name', 'New Shopper')
        ->assertJsonPath('user.role', 'customer')
        ->assertJsonStructure(['token']);

    $this->assertDatabaseHas('users', [
        'email' => 'new@example.com',
        'role' => 'customer',
    ]);
});

it('rejects registration with a duplicate email', function () {
    User::factory()->create(['email' => 'dup@example.com']);

    $this->postJson('/api/v1/auth/register', [
        'name' => 'Dup',
        'email' => 'dup@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertStatus(422)->assertJsonValidationErrors('email');
});

it('logs a customer in', function () {
    $user = User::factory()->create(['email' => 'login@example.com']);

    $this->postJson('/api/v1/auth/login', [
        'email' => 'login@example.com',
        'password' => 'password',
    ])->assertOk()
        ->assertJsonPath('user.email', 'login@example.com')
        ->assertJsonStructure(['token']);
});

it('rejects invalid credentials', function () {
    User::factory()->create(['email' => 'login@example.com']);

    $this->postJson('/api/v1/auth/login', [
        'email' => 'login@example.com',
        'password' => 'wrong-password',
    ])->assertStatus(422)->assertJsonValidationErrors('email');
});

it('returns the authenticated user', function () {
    $user = User::factory()->create();

    Sanctum::actingAs($user);

    $this->getJson('/api/v1/auth/user')
        ->assertOk()
        ->assertJsonPath('user.email', $user->email);
});

it('logs the user out', function () {
    $user = User::factory()->create();

    $token = $user->createToken('test')->plainTextToken;

    $this->withToken($token)
        ->postJson('/api/v1/auth/logout')
        ->assertOk();

    expect($user->tokens()->count())->toBe(0);
});

it('rejects unauthenticated access to protected routes', function () {
    $this->getJson('/api/v1/account/orders')
        ->assertUnauthorized();
});

it('returns a 401 json response for non-json api requests', function () {
    $this->get('/api/v1/account/orders')
        ->assertStatus(401)
        ->assertJson(['message' => 'Unauthenticated.']);
});

it('sends a password reset link with a frontend url', function () {
    Notification::fake();
    $user = User::factory()->create(['email' => 'reset@example.com']);

    $this->postJson('/api/v1/auth/forgot-password', ['email' => 'reset@example.com'])
        ->assertOk()
        ->assertJsonPath('message', 'Password reset link sent to your email.');

    Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use ($user) {
        return str_contains($notification->toMail($user)->actionUrl, '/password/reset/');
    });
});

it('resets the password with a valid token', function () {
    $user = User::factory()->create(['email' => 'reset2@example.com']);
    $token = Password::broker()->createToken($user);

    $this->postJson('/api/v1/auth/reset-password', [
        'email' => 'reset2@example.com',
        'password' => 'new-password',
        'password_confirmation' => 'new-password',
        'token' => $token,
    ])->assertOk();

    expect(Hash::check('new-password', $user->fresh()->password))->toBeTrue();
});
