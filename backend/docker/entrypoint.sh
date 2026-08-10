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
exec /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisord.conf
