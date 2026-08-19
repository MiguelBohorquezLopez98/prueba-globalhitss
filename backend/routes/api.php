<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CargoController;
use App\Http\Controllers\Api\DepartamentoController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

// Rutas públicas
Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login']);
});

// Rutas protegidas con JWT (cualquier usuario autenticado)
Route::middleware('auth:api')->group(function () {

    Route::prefix('auth')->group(function () {
        Route::post('logout',  [AuthController::class, 'logout']);
        Route::post('refresh', [AuthController::class, 'refresh']);
        Route::get('me',       [AuthController::class, 'me']);
    });

    // Lectura de usuarios, departamentos y cargos — cualquier autenticado
    Route::get('usuarios',      [UserController::class, 'index']);
    Route::get('departamentos', [DepartamentoController::class, 'index']);
    Route::get('cargos',        [CargoController::class, 'index']);

    // Crear, editar y eliminar — solo Administrador
    Route::middleware('es.admin')->group(function () {
        Route::post('usuarios',        [UserController::class, 'store']);
        Route::put('usuarios/{id}',    [UserController::class, 'update']);
        Route::patch('usuarios/{id}',  [UserController::class, 'update']);
        Route::delete('usuarios/{id}', [UserController::class, 'destroy']);
    });
});
