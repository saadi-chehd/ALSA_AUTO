<?php

use App\Models\User;

test('login screen can be rendered', function () {
    $response = $this->get(route('login'));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page->component('Auth/Login'));
});

test('administrators can authenticate using the admin login screen', function () {
    $admin = User::factory()->create(['is_admin' => true]);

    $response = $this->post(route('login'), [
        'email' => $admin->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticatedAs($admin);
    $response->assertRedirect(route('admin.dashboard'));
});

test('administrators cannot authenticate with an invalid password', function () {
    $admin = User::factory()->create(['is_admin' => true]);

    $response = $this->from(route('login'))->post(route('login'), [
        'email' => $admin->email,
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
    $response->assertRedirect(route('login'))
        ->assertSessionHasErrors('email');
});

test('authenticated administrators can logout', function () {
    $admin = User::factory()->create(['is_admin' => true]);

    $response = $this->actingAs($admin)->post(route('logout'));

    $this->assertGuest();
    $response->assertRedirect('/');
});
