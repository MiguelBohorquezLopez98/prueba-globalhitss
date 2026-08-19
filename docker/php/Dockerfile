FROM php:8.3-fpm

# Dependencias del sistema
RUN apt-get update && apt-get install -y \
    curl gnupg2 apt-transport-https unzip git libonig-dev \
    && rm -rf /var/lib/apt/lists/*

# Microsoft ODBC Driver 18 (requerido por sqlsrv y pdo_sqlsrv)
RUN curl -fsSL https://packages.microsoft.com/keys/microsoft.asc \
        | gpg --dearmor -o /usr/share/keyrings/microsoft-prod.gpg \
    && curl -fsSL https://packages.microsoft.com/config/debian/12/prod.list \
        > /etc/apt/sources.list.d/mssql-release.list \
    && apt-get update \
    && ACCEPT_EULA=Y apt-get install -y msodbcsql18 unixodbc-dev \
    && rm -rf /var/lib/apt/lists/*

# Extensiones PHP para SQL Server
RUN pecl install sqlsrv pdo_sqlsrv \
    && docker-php-ext-enable sqlsrv pdo_sqlsrv

# Extensiones requeridas por Laravel + OPcache
RUN docker-php-ext-install mbstring exif pcntl bcmath opcache

# Configuración OPcache y PHP-FPM
COPY opcache.ini /usr/local/etc/php/conf.d/opcache.ini
COPY www.conf    /usr/local/etc/php-fpm.d/www.conf

# Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Plantilla .env con configuración MSSQL
COPY .env.docker /docker/.env.docker

# Entrypoint inteligente
COPY entrypoint.sh /entrypoint.sh
RUN sed -i 's/\r$//' /entrypoint.sh && chmod +x /entrypoint.sh

WORKDIR /var/www/html

ENTRYPOINT ["/entrypoint.sh"]
CMD ["php-fpm"]
