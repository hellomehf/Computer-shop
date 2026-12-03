#!/bin/sh
set -e

echo "==> Clearing stale Laravel caches..."
php artisan config:clear
php artisan route:clear
php artisan view:clear

echo "==> Waiting for database connection..."
MAX_RETRIES=15
RETRY_DELAY=2
ATTEMPT=1

until php -r '
    require "vendor/autoload.php";
    $app = require "bootstrap/app.php";
    $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
    try {
        $app->make("db")->connection()->getPdo();
    } catch (\Throwable $e) {
        fwrite(STDERR, $e->getMessage() . PHP_EOL);
        exit(1);
    }
'; do
    if [ "$ATTEMPT" -ge "$MAX_RETRIES" ]; then
        echo "==> ERROR: Could not connect to database after $MAX_RETRIES attempts."
        echo "==> Verify DB_CONNECTION, DB_URL / DATABASE_URL, Render region match (internal vs external URL), and DB_SSLMODE."
        exit 1
    fi
    echo "==> Database not ready yet (attempt $ATTEMPT/$MAX_RETRIES). Retrying in ${RETRY_DELAY}s..."
    ATTEMPT=$((ATTEMPT + 1))
    sleep "$RETRY_DELAY"
done

echo "==> Running migrations..."
php artisan migrate --force

echo "==> Caching config, routes, and views for production..."
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Create storage symlink (safe to run multiple times)
php artisan storage:link || true

echo "==> Starting services..."
# Start Nginx in the background
nginx

# Start PHP-FPM in the foreground (keeps container alive)
exec php-fpm -F
