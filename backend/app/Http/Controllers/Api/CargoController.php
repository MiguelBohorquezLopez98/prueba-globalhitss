<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cargo;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

class CargoController extends Controller
{
    public function index(): JsonResponse
    {
        $cargos = Cache::remember('cargos', 3600, fn () =>
            Cargo::where('activo', true)->get()->values()->toArray()
        );

        return response()->json([
            'success' => true,
            'data'    => $cargos,
        ]);
    }
}
