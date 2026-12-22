enum ApiErrorKind { network, unauthorized, forbidden, validation, tooMany, server, notFound, other }

/// Error tunggal yang dilempar ApiClient; UI cukup menampilkan [message] dan [fieldErrors].
class ApiException implements Exception {
  ApiException(this.kind, this.message, {this.statusCode, this.fieldErrors = const {}});

  final ApiErrorKind kind;
  final String message;
  final int? statusCode;
  final Map<String, String> fieldErrors;

  String? field(String name) => fieldErrors[name];

  @override
  String toString() => message;
}
