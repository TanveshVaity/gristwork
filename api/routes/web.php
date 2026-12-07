<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

// Web routes, not API: the OAuth state lives in the session, and Google's callback
// arrives without the Origin header Sanctum needs to start one.
Route::get('/auth/google/redirect', [AuthController::class, 'redirectToGoogle'])->name('auth.google.redirect');
Route::get('/auth/google/callback', [AuthController::class, 'handleGoogleCallback'])->name('auth.google.callback');

Route::get('/', function () {
    return view('welcome');
});
