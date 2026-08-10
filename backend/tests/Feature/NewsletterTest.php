<?php

it('subscribes an email to the newsletter', function () {
    $this->postJson('/api/v1/newsletter', ['email' => 'fan@example.com'])
        ->assertStatus(201)
        ->assertJsonPath('subscribed', true);

    $this->assertDatabaseHas('newsletter_subscribers', ['email' => 'fan@example.com']);
});

it('does not duplicate newsletter subscriptions', function () {
    $this->postJson('/api/v1/newsletter', ['email' => 'fan@example.com'])->assertStatus(201);
    $this->postJson('/api/v1/newsletter', ['email' => 'fan@example.com'])->assertOk();

    $this->assertDatabaseCount('newsletter_subscribers', 1);
});

it('rejects an invalid newsletter email', function () {
    $this->postJson('/api/v1/newsletter', ['email' => 'not-an-email'])
        ->assertStatus(422)
        ->assertJsonValidationErrors('email');
});
