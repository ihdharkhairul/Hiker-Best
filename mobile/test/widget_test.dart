import 'package:flutter_test/flutter_test.dart';
import 'package:hikerbest_mobile/core/config/app_config.dart';

void main() {
  test('fixAssetUrl mengganti host aset ke host API', () {
    final fixed = AppConfig.fixAssetUrl('http://127.0.0.1:8000/storage/mountains/a.jpg');
    expect(fixed, 'http://10.0.2.2:8000/storage/mountains/a.jpg');
    expect(AppConfig.fixAssetUrl(null), isNull);
  });
}
