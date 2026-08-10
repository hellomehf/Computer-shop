<?php

namespace App\Support;

use Cloudinary\Cloudinary;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class ImageStorage
{
    public static function storeProductImage(UploadedFile $file, string $name): string
    {
        if (self::cloudinaryConfigured()) {
            $result = app(Cloudinary::class)->uploadApi()->upload($file->getRealPath(), [
                'public_id' => 'products/'.pathinfo($name, PATHINFO_FILENAME),
                'resource_type' => 'image',
            ]);

            return $result['secure_url'];
        }

        return $file->storeAs('products', $name, 'public');
    }

    public static function deleteStoredImage(?string $value): void
    {
        if (! $value) {
            return;
        }

        if (self::isRemoteUrl($value)) {
            if (self::cloudinaryConfigured()) {
                $publicId = self::publicIdFromCloudinaryUrl($value);

                if ($publicId) {
                    app(Cloudinary::class)->uploadApi()->destroy($publicId);
                }
            }

            return;
        }

        Storage::disk('public')->delete($value);
    }

    public static function normalizeImageUrl(?string $value): ?string
    {
        if (! $value) {
            return null;
        }

        if (self::isRemoteUrl($value)) {
            return $value;
        }

        return asset('storage/'.$value);
    }

    private static function cloudinaryConfigured(): bool
    {
        return (bool) config('filesystems.disks.cloudinary.url');
    }

    private static function isRemoteUrl(string $value): bool
    {
        return str_starts_with($value, 'http://') || str_starts_with($value, 'https://');
    }

    private static function publicIdFromCloudinaryUrl(string $url): ?string
    {
        $path = parse_url($url, PHP_URL_PATH);

        if (! $path || ! str_contains($path, '/upload/')) {
            return null;
        }

        $path = substr($path, strpos($path, '/upload/') + strlen('/upload/'));
        $path = preg_replace('#^v\d+/#', '', $path);
        $path = preg_replace('#\.(png|jpe?g|gif|webp|bmp|svg|avif)$#i', '', $path);

        return $path ?: null;
    }
}
