<?php

/*
 * CORS: hanya alamat frontend yang boleh memanggil API dari browser (Modul 11, langkah 42).
 * Aplikasi mobile (Flutter) tidak mengirim header Origin, jadi tidak terpengaruh aturan ini.
 *
 * - FRONTEND_URL            alamat web utama (wajib sama dengan alamat Next.js)
 * - CORS_ALLOWED_ORIGINS    tambahan alamat lain, dipisah koma (opsional), mis. http://localhost:3001
 */
$origins = array_filter(array_map('trim', array_merge(
    [env('FRONTEND_URL', 'http://localhost:3000')],
    explode(',', (string) env('CORS_ALLOWED_ORIGINS', '')),
)));

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['*'],
    'allowed_origins' => array_values(array_unique($origins)),
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => false,
];
