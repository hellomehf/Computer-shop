#!/bin/sh
set -e

echo "==> Running Laravel setup..."

# Cache config, routes, views for production
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Run database migrations
echo "==> Running migrations..."
php artisan migrate --force

# Create storage symlink (safe to run multiple times)
php artisan storage:link || true

echo "==> Starting services..."
# Start Nginx in the background
nginx

# Start PHP-FPM in the foreground (keeps container alive)
exec php-fpm -F
