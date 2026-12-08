<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;

uses(RefreshDatabase::class);

/** @param array<string, mixed> $attributes */
function fakeGoogle(array $attributes = []): void
{
    Socialite::fake('google', SocialiteUser::fake($attributes + [
        'id' => 'google-1',
        'name' => 'Ada Lovelace',
        'email' => 'Ada@Example.com',
        'email_verified' => true,
    ]));
}

test('a new Google user gets a verified account without a password and is signed in', function () {
    fakeGoogle();

    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/home');

    $user = User::sole();

    expect($user->email)->toBe('ada@example.com')
        ->and($user->username)->toBe('ada-lovelace')
        ->and($user->password)->toBeNull()
        ->and($user->email_verified_at)->not->toBeNull();
    $this->assertAuthenticatedAs($user);
    $this->assertDatabaseHas('social_accounts', ['user_id' => $user->id, 'provider_user_id' => 'google-1']);
});

test('a linked Google account signs in the same user even after its email changes', function () {
    $user = User::factory()->create();
    DB::table('social_accounts')->insert(['user_id' => $user->id, 'provider' => 'google', 'provider_user_id' => 'google-1']);
    fakeGoogle(['email' => 'new-address@example.com']);

    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/home');

    $this->assertAuthenticatedAs($user);
    $this->assertDatabaseCount('users', 1);
});

test('linking an unverified account revokes its password and sessions', function () {
    $user = User::factory()->unverified()->create(['email' => 'ada@example.com']);
    DB::table('sessions')->insert(['id' => 'someone-else', 'user_id' => $user->id, 'payload' => '', 'last_activity' => time()]);
    fakeGoogle();

    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/home');

    $this->assertAuthenticatedAs($user);
    $this->assertDatabaseCount('users', 1);
    $this->assertDatabaseMissing('sessions', ['id' => 'someone-else']);
    expect($user->fresh()->password)->toBeNull();
});

test('linking a verified account keeps its password', function () {
    $user = User::factory()->create(['email' => 'ada@example.com']);
    fakeGoogle();

    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/home');

    expect($user->fresh()->password)->not->toBeNull();
});

test('an email Google has not verified creates and links nothing', function () {
    $user = User::factory()->unverified()->create(['email' => 'ada@example.com']);
    fakeGoogle(['email_verified' => false]);

    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/login?error=google');

    $this->assertGuest();
    $this->assertDatabaseCount('social_accounts', 0);
    expect($user->fresh()->password)->not->toBeNull();
});

test('a failed or declined Google sign-in returns to the login page', function () {
    Socialite::fake('google', fn () => throw new RuntimeException('access_denied'));

    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/login?error=google');

    $this->assertGuest();
});

test('the redirect route does not leave for Google without credentials', function () {
    config(['services.google.client_id' => null]);

    $this->get('/auth/google/redirect')->assertRedirect('http://localhost:3000/login?error=google');
});

test('the redirect route sends the browser to Google with the session state', function () {
    config(['services.google.client_id' => 'dummy-id']);

    $location = $this->get('/auth/google/redirect')->assertRedirect()->headers->get('Location');
    parse_str(parse_url($location, PHP_URL_QUERY), $query);

    expect($location)->toStartWith('https://accounts.google.com/')
        ->and($query['redirect_uri'])->toBe('http://localhost:3000/auth/google/callback')
        ->and($query['state'])->toBe(session('state'));
});
