<?php

use App\Models\User;
use Laravel\Sanctum\Sanctum;

function actingAsCustomer(): User
{
    $user = User::factory()->create();

    Sanctum::actingAs($user);

    return $user;
}

function actingAsAdmin(): User
{
    $user = User::factory()->admin()->create();

    Sanctum::actingAs($user, ['*']);

    return $user;
}
