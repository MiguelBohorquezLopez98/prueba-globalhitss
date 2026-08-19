<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Departamento extends Model
{
    protected $fillable = [
        'codigo',
        'nombre',
        'activo',
        'idUsuarioCreacion',
    ];

    protected $casts = [
        'activo' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::saved(fn () => Cache::forget('departamentos'));
        static::deleted(fn () => Cache::forget('departamentos'));
    }

    public function cargos()
    {
        return $this->hasMany(Cargo::class, 'idDepartamento');
    }

    public function users()
    {
        return $this->hasMany(User::class, 'idDepartamento');
    }
}
