<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Cargo extends Model
{
    protected $fillable = [
        'codigo',
        'nombre',
        'idDepartamento',
        'activo',
        'idUsuarioCreacion',
    ];

    protected $casts = [
        'activo' => 'boolean',
    ];

    protected static function booted(): void
    {
        // 'departamentos' incluye los cargos anidados (ver DepartamentoController),
        // asi que un cambio en Cargo tambien invalida esa cache.
        $flush = function () {
            Cache::forget('cargos');
            Cache::forget('departamentos');
        };

        static::saved($flush);
        static::deleted($flush);
    }

    public function users()
    {
        return $this->hasMany(User::class, 'idCargo');
    }
}
