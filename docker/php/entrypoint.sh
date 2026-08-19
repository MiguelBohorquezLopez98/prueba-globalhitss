#!/bin/bash
set -e

WORKDIR=/var/www/html

echo ""
echo "========================================="
echo "  PruebaGlobalH - Backend Laravel"
echo "========================================="

# 1. Crear proyecto Laravel si no existe
if [ ! -f "$WORKDIR/artisan" ]; then
    echo "[1/8] Creando proyecto Laravel (primera ejecucion)..."
    composer create-project laravel/laravel "$WORKDIR" --prefer-dist --no-interaction
    echo "      Proyecto creado."
else
    echo "[1/8] Proyecto Laravel detectado. Omitiendo creacion."
fi

# 2. Instalar JWT Auth si no esta en composer.json
if ! grep -q "php-open-source-saver/jwt-auth" "$WORKDIR/composer.json" 2>/dev/null; then
    echo "[2/8] Instalando php-open-source-saver/jwt-auth..."
    cd "$WORKDIR" && composer require php-open-source-saver/jwt-auth --no-interaction
    echo "      JWT instalado."
else
    echo "[2/8] JWT ya instalado."
fi

cd "$WORKDIR"

# 3. Configurar .env si no tiene la conexion sqlsrv
if ! grep -q "DB_CONNECTION=sqlsrv" "$WORKDIR/.env" 2>/dev/null; then
    echo "[3/8] Configurando .env para MSSQL..."
    cp /docker/.env.docker "$WORKDIR/.env"
    echo "      .env configurado."
else
    echo "[3/8] .env ya configurado."
fi

# 4. Generar APP_KEY si esta vacia
if grep -q "^APP_KEY=$" "$WORKDIR/.env"; then
    echo "[4/8] Generando APP_KEY..."
    php artisan key:generate --ansi --force
fi

# Publicar config JWT y generar JWT_SECRET si esta vacio
if grep -q "^JWT_SECRET=$" "$WORKDIR/.env" 2>/dev/null || ! grep -q "JWT_SECRET" "$WORKDIR/.env" 2>/dev/null; then
    echo "[4/8] Publicando config JWT y generando JWT_SECRET..."
    php artisan vendor:publish \
        --provider="PHPOpenSourceSaver\JWTAuth\Providers\LaravelServiceProvider" \
        --force --no-interaction 2>/dev/null || true
    php artisan jwt:secret --force
fi

# 5. Permisos de escritura para Laravel
echo "[5/8] Ajustando permisos..."
chown -R www-data:www-data storage bootstrap/cache 2>/dev/null || true
chmod -R 775 storage bootstrap/cache 2>/dev/null || true

# 6. Ejecutar migraciones contra MSSQL (idempotente: solo aplica pendientes)
echo "[6/8] Ejecutando migraciones..."
php artisan migrate --force

# 7. Sembrar datos de prueba solo si la base esta vacia (evita duplicados en reinicios)
USER_COUNT=$(php artisan tinker --execute="echo \App\Models\User::count();" 2>/dev/null | tr -d '[:space:]')
if [ "$USER_COUNT" = "0" ] || [ -z "$USER_COUNT" ]; then
    echo "[7/8] Base de datos sin usuarios. Ejecutando seeders..."
    php artisan db:seed --force
else
    echo "[7/8] Ya existen $USER_COUNT usuario(s). Omitiendo seeders."
fi

# 8. Optimizar autoloader y cachear config/rutas/eventos de Laravel
echo "[8/8] Optimizando autoloader y ejecutando php artisan optimize..."
composer dump-autoload --optimize --no-interaction 2>/dev/null || true
php artisan optimize --no-interaction 2>/dev/null || true

echo ""
echo "  Backend listo. Iniciando PHP-FPM..."
echo "========================================="
echo ""

exec "$@"
