/// Konfigurasi lingkungan. Ubah lewat --dart-define, tanpa mengedit source:
///   Emulator Android : flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8000/api/v1
///   Perangkat fisik  : flutter run --dart-define=API_BASE_URL=http://192.168.x.x:8000/api/v1
///   Produksi (HTTPS) : flutter build apk --release --dart-define=API_BASE_URL=https://domain-anda/api/v1
class AppConfig {
  AppConfig._();

  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:8000/api/v1',
  );

  /// Base URL dengan garis miring penutup, supaya Dio menyambung 'mountains' menjadi '/api/v1/mountains'.
  static String get apiRoot => apiBaseUrl.endsWith('/') ? apiBaseUrl : '$apiBaseUrl/';

  /// Host server (tanpa /api/v1), dipakai untuk menormalkan URL gambar dari backend.
  static Uri get serverOrigin {
    final u = Uri.parse(apiBaseUrl);
    return Uri(scheme: u.scheme, host: u.host, port: u.hasPort ? u.port : null);
  }

  /// Backend membuat URL aset dari APP_URL (mis. 127.0.0.1) yang tak terjangkau dari
  /// emulator/HP; ganti host-nya dengan host API yang sedang dipakai.
  static String? fixAssetUrl(String? url) {
    if (url == null || url.isEmpty) return null;
    final u = Uri.tryParse(url);
    if (u == null || !u.hasScheme) return url;
    final o = serverOrigin;
    return u.replace(scheme: o.scheme, host: o.host, port: o.hasPort ? o.port : null).toString();
  }
}
