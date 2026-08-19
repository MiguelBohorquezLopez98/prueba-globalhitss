# Administración de Usuarios

Prueba técnica: API REST en Laravel + SQL Server (MSSQL) y módulo web en Angular + Angular Material para gestionar usuarios, departamentos y cargos.

## Stack

- **Backend**: Laravel 13, driver `sqlsrv`/`pdo_sqlsrv`, autenticación JWT (`php-open-source-saver/jwt-auth`), autorización por rol vía middleware.
- **Frontend**: Angular 21 + Angular Material, SASS (SMACSS + BEM), Reactive Forms, Signals.
- **Base de datos**: SQL Server 2022 (Express).
- **Infraestructura**: Docker Compose (SQL Server + PHP-FPM + Nginx + Angular servido con Nginx).

## Requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (con soporte para Linux containers).
- Puertos libres en el host: `4200`, `8080`, `1434`.

No se necesita instalar PHP, Composer, Node ni SQL Server en el equipo — todo corre en contenedores.

## Levantar el proyecto

Desde la raíz del repositorio:

```bash
docker compose up -d --build
```

La primera vez esto va a:

1. Levantar SQL Server y esperar a que esté saludable.
2. Crear la base de datos `prueba` si no existe (servicio `db-init`).
3. Construir la imagen del backend (PHP 8.3 + extensiones `sqlsrv`/`pdo_sqlsrv`) e instalar dependencias.
4. Ejecutar las migraciones automáticamente.
5. Sembrar datos de prueba (departamentos, cargos y usuarios) **solo si la base está vacía** — en arranques posteriores esto se omite para no duplicar datos.
6. Construir el frontend Angular (`ng build --configuration production`) y servirlo con Nginx.

El primer arranque tarda unos minutos (build de imágenes + instalación de dependencias). Podés seguir el progreso del backend con:

```bash
docker compose logs -f app
```

Cuando el log muestre `ready to handle connections`, la API está lista.

## Acceso

| Servicio | URL |
|---|---|
| Frontend (Angular) | http://localhost:4200 |
| API (Laravel) | http://localhost:8080/api |
| SQL Server | `localhost,1434` |

### Usuario administrador de prueba

El único cargo con permisos de escritura (crear/editar/eliminar usuarios) es **Administrador**. El seeder crea, entre otros, este usuario con ese cargo:

```
Email:    ppicapiedra@mail.com
Password: Password123
```

El resto de los usuarios sembrados (`pmarmol`, `jalimana`, `wwhite`, `sgoodman`, etc., todos con la misma contraseña `Password123`) pueden iniciar sesión y **listar** usuarios/departamentos/cargos, pero no pueden crear, editar ni eliminar (reciben `403`).

## Endpoints principales

Todas las rutas (excepto `login`) requieren header `Authorization: Bearer {token}`.

| Método | Ruta | Descripción | Rol requerido |
|---|---|---|---|
| POST | `/api/auth/login` | Iniciar sesión, devuelve token JWT | — |
| POST | `/api/auth/logout` | Cerrar sesión | Autenticado |
| POST | `/api/auth/refresh` | Renovar token | Autenticado |
| GET | `/api/auth/me` | Usuario autenticado actual | Autenticado |
| GET | `/api/usuarios` | Listar usuarios | Autenticado |
| POST | `/api/usuarios` | Crear usuario | Administrador |
| PUT/PATCH | `/api/usuarios/{id}` | Editar usuario | Administrador |
| DELETE | `/api/usuarios/{id}` | Eliminar usuario | Administrador |
| GET | `/api/departamentos` | Listar departamentos (con sus cargos) | Autenticado |
| GET | `/api/cargos` | Listar cargos | Autenticado |

Ejemplo rápido con `curl`:

```bash
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ppicapiedra@mail.com","password":"Password123"}' \
  | python3 -c "import sys,json;print(json.load(sys.stdin)['token'])")

curl -s http://localhost:8080/api/usuarios -H "Authorization: Bearer $TOKEN"
```

## Comandos útiles

```bash
# Ver logs de un servicio
docker compose logs -f app        # backend
docker compose logs -f frontend   # frontend

# Ejecutar artisan dentro del contenedor
docker compose exec app php artisan migrate:status
docker compose exec app php artisan tinker

# Detener todo (conserva los datos de SQL Server)
docker compose down

# Reiniciar desde cero (borra también la base de datos)
docker compose down -v
docker compose up -d --build
```

## Desarrollo del frontend fuera de Docker (opcional)

Para iterar más rápido en el frontend sin reconstruir la imagen en cada cambio, podés correrlo localmente contra el backend ya dockerizado:

```bash
cd frontend
npm install
npm start   # ng serve, sirve en http://localhost:4200 y apunta a http://localhost:8080/api
```

## Estructura del repositorio

```
.
├── backend/          # API Laravel
├── frontend/          # SPA Angular
├── docker/
│   ├── php/           # Dockerfile + entrypoint del backend
│   └── nginx/          # Configuración de Nginx para el backend
└── docker-compose.yml
```
