<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EsAdministrador
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = auth('api')->user();

        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'No autenticado.',
            ], 401);
        }

        $user->loadMissing('cargo');

        if ($user->cargo?->nombre !== 'Administrador') {
            return response()->json([
                'success' => false,
                'message' => 'Solo los usuarios con cargo Administrador pueden realizar esta acción.',
            ], 403);
        }

        return $next($request);
    }
}
