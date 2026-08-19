<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // idDepartamento: 1=TI, 2=Legal, 3=Seguridad, 4=Eventos y Buffets
        // idCargo: 1=Administrador, 2=Lider Frontend, 3=Lider Backend,
        //          4=Desarrollador Frontend, 5=Abogado, 6=Guardia, 7=Pollero
        $users = [
            [
                'usuario'        => 'ppicapiedra',
                'primerNombre'   => 'Pedro',
                'primerApellido' => 'Picapiedra',
                'idDepartamento' => 1,
                'idCargo'        => 1,
                'email'          => 'ppicapiedra@mail.com',
                'password'       => Hash::make('Password123'),
            ],
            [
                'usuario'        => 'pmarmol',
                'primerNombre'   => 'Pablo',
                'primerApellido' => 'Marmol',
                'idDepartamento' => 1,
                'idCargo'        => 2,
                'email'          => 'pmarmol@mail.com',
                'password'       => Hash::make('Password123'),
            ],
            [
                'usuario'        => 'jalimana',
                'primerNombre'   => 'Juanito',
                'primerApellido' => 'Alimaña',
                'idDepartamento' => 1,
                'idCargo'        => 3,
                'email'          => 'jalimana@mail.com',
                'password'       => Hash::make('Password123'),
            ],
            [
                'usuario'        => 'wwhite',
                'primerNombre'   => 'Walter',
                'primerApellido' => 'White',
                'idDepartamento' => 1,
                'idCargo'        => 4,
                'email'          => 'wwhite@mail.com',
                'password'       => Hash::make('Password123'),
            ],
            [
                'usuario'        => 'jpinkman',
                'primerNombre'   => 'Jesse',
                'primerApellido' => 'Pinkman',
                'idDepartamento' => 1,
                'idCargo'        => 4,
                'email'          => 'jpinkman@mail.com',
                'password'       => Hash::make('Password123'),
            ],
            [
                'usuario'        => 'sgoodman',
                'primerNombre'   => 'Saul',
                'primerApellido' => 'Goodman',
                'idDepartamento' => 2,
                'idCargo'        => 5,
                'email'          => 'sgoodman@mail.com',
                'password'       => Hash::make('Password123'),
            ],
            [
                'usuario'        => 'mehrmantraut',
                'primerNombre'   => 'Mike',
                'primerApellido' => 'Ehrmantraut',
                'idDepartamento' => 3,
                'idCargo'        => 6,
                'email'          => 'mehrmantraut@mail.com',
                'password'       => Hash::make('Password123'),
            ],
            [
                'usuario'        => 'kwexler',
                'primerNombre'   => 'Kimberly',
                'primerApellido' => 'Wexler',
                'idDepartamento' => 2,
                'idCargo'        => 5,
                'email'          => 'kwexler@mail.com',
                'password'       => Hash::make('Password123'),
            ],
            [
                'usuario'        => 'gfring',
                'primerNombre'   => 'Gustavo',
                'primerApellido' => 'Fring',
                'idDepartamento' => 4,
                'idCargo'        => 7,
                'email'          => 'gfring@mail.com',
                'password'       => Hash::make('Password123'),
            ],
            [
                'usuario'        => 'hmcgill',
                'primerNombre'   => 'Jimmy',
                'primerApellido' => 'McGill',
                'idDepartamento' => 2,
                'idCargo'        => 5,
                'email'          => 'hmcgill@mail.com',
                'password'       => Hash::make('Password123'),
            ],
        ];

        foreach ($users as $user) {
            User::create($user);
        }
    }
}
