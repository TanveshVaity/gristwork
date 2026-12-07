<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

// Sanctum starts a session only for requests coming from the frontend.
beforeEach(fn () => $this->withHeader('Origin', 'http://localhost:3000'));

test('registering creates a user with a lowercase email and username and signs them in', function () {
    $this->postJson('/api/register', ['name' => 'Ada Love.lace', 'email' => 'Ada.L@Example.com', 'password' => 'secret-pass'])
        ->assertCreated()
        ->assertJsonMissingPath('password');

    $user = User::sole();

    expect($user->email)->toBe('ada.l@example.com')
        ->and($user->username)->toBe('ada-lovelace');
    $this->assertAuthenticatedAs($user);
});

test('a taken username gets a numeric suffix', function () {
    User::factory()->create(['username' => 'ada']);

    $this->postJson('/api/register', ['name' => 'Ada', 'email' => 'ada@example.com', 'password' => 'secret-pass'])
        ->assertCreated();

    expect(User::firstWhere('email', 'ada@example.com')->username)->toMatch('/^ada-\d+$/');
});

test('reserved or unusable names never become a bare username', function (string $name, string $pattern) {
    $this->postJson('/api/register', ['name' => $name, 'email' => 'private.person+tag@example.com', 'password' => 'secret-pass'])
        ->assertCreated();

    expect(User::sole()->username)->toMatch($pattern);
})->with([
    'reserved word' => ['Admin', '/^admin-\d+$/'],
    'nothing usable' => ['!!!', '/^user-\d+$/'],
    'email typed as name' => ['private.person@example.com', '/^user-\d+$/'],
]);

test('registering rejects an email that differs only by case', function () {
    User::factory()->create(['email' => 'ada@example.com']);

    $this->postJson('/api/register', ['name' => 'Ada', 'email' => 'ADA@example.com', 'password' => 'secret-pass'])
        ->assertJsonValidationErrors(['email' => 'The email has already been taken.']);
});

test('registering rejects a short password', function () {
    $this->postJson('/api/register', ['name' => 'Ada', 'email' => 'ada@example.com', 'password' => 'short'])
        ->assertJsonValidationErrors('password');
});

test('registering rejects a password over 72 bytes', function () {
    $this->postJson('/api/register', ['name' => 'Ada', 'email' => 'ada@example.com', 'password' => str_repeat('é', 37)])
        ->assertJsonValidationErrors(['password' => 'The password is too long.']);
});

test('a user can sign in with any email casing and sign out', function () {
    $user = User::factory()->create(['email' => 'ada@example.com']);

    $this->postJson('/api/login', ['email' => 'Ada@Example.com', 'password' => 'password'])->assertOk();
    $this->assertAuthenticatedAs($user);

    $this->postJson('/api/logout')->assertNoContent();
    $this->assertGuest('web');
});

test('a wrong password is rejected', function () {
    User::factory()->create(['email' => 'ada@example.com']);

    $this->postJson('/api/login', ['email' => 'ada@example.com', 'password' => 'nope-nope'])
        ->assertJsonValidationErrors(['email' => __('auth.failed')]);
    $this->assertGuest('web');
});

test('sign in attempts are rate limited', function () {
    foreach (range(1, 5) as $attempt) {
        $this->postJson('/api/login', ['email' => 'ada@example.com', 'password' => 'nope-nope'])->assertUnprocessable();
    }

    $this->postJson('/api/login', ['email' => 'ada@example.com', 'password' => 'nope-nope'])->assertTooManyRequests();
});

test('the current user requires authentication', function () {
    $this->getJson('/api/user')->assertUnauthorized();
});
