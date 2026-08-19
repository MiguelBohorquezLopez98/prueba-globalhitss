<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'jwt.verify'   => \PHPOpenSourceSaver\JWTAuth\Http\Middleware\Authenticate::class,
            'es.admin'     => \App\Http\Middleware\EsAdministrador::class,
        ]);

        // API-only: nunca redirigir a una ruta 'login' web (no existe) cuando
        // no hay sesion/token. Sin esto, un request sin Accept: application/json
        // hace que Authenticate::redirectTo() llame a route('login') y lance
        // RouteNotFoundException, devolviendo 500 en vez de 401.
        $middleware->redirectGuestsTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Unifica el shape de los errores de $request->validate() con el resto
        // de la API ({"success":false,"message":...}), en vez del formato por
        // defecto de Laravel ({"message":...,"errors":{...}}).
        $exceptions->render(function (ValidationException $e, Request $request) {
            if ($request->is('api/*') || $request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => $e->getMessage(),
                    'errors'  => $e->errors(),
                ], $e->status);
            }
        });
    })->create();
