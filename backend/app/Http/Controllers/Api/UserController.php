<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::with(['departamento', 'cargo'])->get();

        return response()->json([
            'success' => true,
            'data'    => $users,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'usuario'         => 'required|string|max:100|unique:users,usuario',
            'primerNombre'    => 'required|string|max:100',
            'segundoNombre'   => 'nullable|string|max:100',
            'primerApellido'  => 'required|string|max:100',
            'segundoApellido' => 'nullable|string|max:100',
            'idDepartamento'  => 'required|integer|exists:departamentos,id',
            'idCargo'         => 'required|integer|exists:cargos,id',
            'email'           => 'required|email|unique:users,email',
            'password'        => 'required|string|min:6',
        ]);

        if (!\App\Models\Cargo::where('id', $data['idCargo'])
                ->where('idDepartamento', $data['idDepartamento'])
                ->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'El cargo seleccionado no pertenece al departamento indicado.',
            ], 422);
        }

        $data['password'] = Hash::make($data['password']);

        $user = User::create($data);
        $user->load(['departamento', 'cargo']);

        return response()->json([
            'success' => true,
            'data'    => $user,
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $user = User::findOrFail($id);

        $data = $request->validate([
            'usuario'         => ['sometimes', 'string', 'max:100', Rule::unique('users', 'usuario')->ignore($id)],
            'primerNombre'    => 'sometimes|string|max:100',
            'segundoNombre'   => 'nullable|string|max:100',
            'primerApellido'  => 'sometimes|string|max:100',
            'segundoApellido' => 'nullable|string|max:100',
            'idDepartamento'  => 'sometimes|integer|exists:departamentos,id',
            'idCargo'         => 'sometimes|integer|exists:cargos,id',
            'email'           => ['sometimes', 'email', Rule::unique('users', 'email')->ignore($id)],
            'password'        => 'sometimes|string|min:6',
        ]);

        $idCargo       = $data['idCargo']        ?? $user->idCargo;
        $idDepartamento = $data['idDepartamento'] ?? $user->idDepartamento;

        if (!\App\Models\Cargo::where('id', $idCargo)
                ->where('idDepartamento', $idDepartamento)
                ->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'El cargo seleccionado no pertenece al departamento indicado.',
            ], 422);
        }

        if (isset($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        }

        $user->update($data);
        $user->load(['departamento', 'cargo']);

        return response()->json([
            'success' => true,
            'data'    => $user,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $user = User::findOrFail($id);
        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'Usuario eliminado correctamente.',
        ]);
    }
}
