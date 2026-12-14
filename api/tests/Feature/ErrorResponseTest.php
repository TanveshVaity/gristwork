<?php

use Illuminate\Support\Facades\Route;

test('api errors share one message shape', function (string $method, string $path, int $status, string $message) {
    config(['app.debug' => false]);
    Route::get('/api/boom', fn () => throw new RuntimeException('secret detail'));

    $this->json($method, $path)->assertStatus($status)->assertExactJson(['message' => $message]);
})->with([
    'unauthenticated' => ['GET', '/api/user', 401, 'Please log in to continue.'],
    'unknown route' => ['GET', '/api/nope', 404, 'We could not find that.'],
    'wrong method' => ['GET', '/api/login', 405, 'That action is not supported.'],
    'server error' => ['GET', '/api/boom', 500, 'Something went wrong. Please try again.'],
]);

test('validation errors keep their field messages', function () {
    $this->postJson('/api/login')
        ->assertUnprocessable()
        ->assertJsonStructure(['message', 'errors' => ['email', 'password']]);
});
