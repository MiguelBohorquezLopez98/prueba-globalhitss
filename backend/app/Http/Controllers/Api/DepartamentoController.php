<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Departamento;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

class DepartamentoController extends Controller
{
    public function index(): JsonResponse
    {
        $departamentos = Cache::remember('departamentos', 3600, fn () =>
            Departamento::where('activo', true)
                ->with(['cargos' => fn ($q) => $q->where('activo', true)->orderBy('nombre')])
                ->get()
                ->values()
                ->toArray()
        );

        return response()->json([
            'success' => true,
            'data'    => $departamentos,
        ]);
    }
}
