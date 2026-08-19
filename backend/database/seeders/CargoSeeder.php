<?php

namespace Database\Seeders;

use App\Models\Cargo;
use App\Models\Departamento;
use Illuminate\Database\Seeder;

class CargoSeeder extends Seeder
{
    public function run(): void
    {
        $ti  = Departamento::where('nombre', 'Tecnologías de la Información')->value('id');
        $leg = Departamento::where('nombre', 'Legal')->value('id');
        $seg = Departamento::where('nombre', 'Seguridad')->value('id');
        $evb = Departamento::where('nombre', 'Eventos y Buffets')->value('id');

        $cargos = [
            ['codigo' => 'ADM', 'nombre' => 'Administrador',         'idDepartamento' => $ti,  'activo' => true, 'idUsuarioCreacion' => 1],
            ['codigo' => 'LFE', 'nombre' => 'Líder Frontend',        'idDepartamento' => $ti,  'activo' => true, 'idUsuarioCreacion' => 1],
            ['codigo' => 'LBA', 'nombre' => 'Líder Backend',         'idDepartamento' => $ti,  'activo' => true, 'idUsuarioCreacion' => 1],
            ['codigo' => 'DFE', 'nombre' => 'Desarrollador Frontend','idDepartamento' => $ti,  'activo' => true, 'idUsuarioCreacion' => 1],
            ['codigo' => 'ABO', 'nombre' => 'Abogado',               'idDepartamento' => $leg, 'activo' => true, 'idUsuarioCreacion' => 1],
            ['codigo' => 'GUA', 'nombre' => 'Guardia',               'idDepartamento' => $seg, 'activo' => true, 'idUsuarioCreacion' => 1],
            ['codigo' => 'POL', 'nombre' => 'Pollero',               'idDepartamento' => $evb, 'activo' => true, 'idUsuarioCreacion' => 1],
        ];

        foreach ($cargos as $cargo) {
            Cargo::updateOrCreate(
                ['codigo' => $cargo['codigo']],
                $cargo
            );
        }
    }
}
