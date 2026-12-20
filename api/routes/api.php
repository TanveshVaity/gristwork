<?php

use App\Http\Controllers\AttemptController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ResourceController;
use App\Http\Controllers\TakeawayController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::post('/resources', [ResourceController::class, 'store'])->middleware('throttle:30,1');
    Route::get('/home', [AttemptController::class, 'home']);

    Route::prefix('resources/{resource}')->where(['resource' => '[0-9]{1,18}'])->group(function () {
        Route::get('/', [AttemptController::class, 'show']);
        Route::patch('/', [ResourceController::class, 'update']);
        Route::delete('/', [ResourceController::class, 'destroy']);
        Route::patch('/attempt', [AttemptController::class, 'update']);
        Route::post('/start', [AttemptController::class, 'start']);
        Route::post('/finish', [TakeawayController::class, 'finish']);
    });

    Route::get('/takeaways', [TakeawayController::class, 'index']);
    Route::get('/takeaways/{takeaway}', [TakeawayController::class, 'show'])->where('takeaway', '[0-9]{1,18}');

    Route::get('/user', function (Request $request) {
        return $request->user();
    });
});
