<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->statefulApi();
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        $exceptions->respond(function (Response $response, Throwable $e, Request $request) {
            $status = $response->getStatusCode();

            if (! $request->is('api/*') || ! $response instanceof JsonResponse || ($status >= 500 && config('app.debug'))) {
                return $response;
            }

            $body = $response->getData(true);

            return $response->setData(array_filter([
                'message' => match ($status) {
                    401 => 'Please log in to continue.',
                    403 => 'You are not allowed to do that.',
                    404 => 'We could not find that.',
                    405 => 'That action is not supported.',
                    419 => 'Your session expired. Refresh the page and try again.',
                    429 => 'Too many tries. Wait a minute and try again.',
                    500 => 'Something went wrong. Please try again.',
                    default => $body['message'] ?? 'Something went wrong. Please try again.',
                },
                'errors' => $body['errors'] ?? null,
            ]));
        });
    })->create();
