# ─── Stage 1: Composer dependencies ───────────────────────────────────────────
FROM composer:2.7 AS composer-stage

WORKDIR /app

COPY . .

RUN composer install \
    --no-dev \
    --optimize-autoloader \
    --no-scripts \
    --ignore-platform-reqs \
    --prefer-dist

# ─── Stage 2: Production image ────────────────────────────────────────────────
FROM php:8.3-fpm-alpine

# Install system dependencies + PHP extensions
RUN apk add --no-cache \
        nginx \
        supervisor \
        curl \
        libpng-dev \
        libjpeg-turbo-dev \
        libwebp-dev \
        freetype-dev \
        libzip-dev \
        icu-dev \
        oniguruma-dev \
        postgresql-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install -j$(nproc) \
        pdo \
        pdo_pgsql \
        pgsql \
        gd \
        zip \
        intl \
        mbstring \
        opcache \
        bcmath \
        pcntl \
    && rm -rf /var/cache/apk/*

# Copy PHP config
COPY docker/php.ini /usr/local/etc/php/conf.d/app.ini

# Configure PHP-FPM to use Unix socket instead of TCP
RUN echo "[www]" > /usr/local/etc/php-fpm.d/zz-socket.conf \
    && echo "listen = /var/run/php-fpm.sock" >> /usr/local/etc/php-fpm.d/zz-socket.conf \
    && echo "listen.owner = www-data" >> /usr/local/etc/php-fpm.d/zz-socket.conf \
    && echo "listen.group = www-data" >> /usr/local/etc/php-fpm.d/zz-socket.conf \
    && echo "listen.mode = 0660" >> /usr/local/etc/php-fpm.d/zz-socket.conf \
    && echo "clear_env = no" >> /usr/local/etc/php-fpm.d/zz-socket.conf

# Copy nginx config
COPY docker/nginx.conf /etc/nginx/nginx.conf

# Copy supervisord config
COPY docker/supervisord.conf /etc/supervisor/conf.d/supervisord.conf

# Copy entrypoint script
COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

WORKDIR /var/www/html

# Copy application files
COPY --from=composer-stage /app .

# Set permissions
RUN chown -R www-data:www-data /var/www/html \
    && chmod -R 755 /var/www/html/storage \
    && chmod -R 755 /var/www/html/bootstrap/cache

EXPOSE 8080

ENTRYPOINT ["/entrypoint.sh"]
