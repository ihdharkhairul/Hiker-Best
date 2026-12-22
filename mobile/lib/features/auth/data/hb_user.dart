class HbUser {
  const HbUser({
    required this.id, required this.name, required this.username, required this.email,
    required this.role, this.phone, this.gender, this.birthDate, this.photoUrl,
  });

  final int id;
  final String name, username, email, role;
  final String? phone, gender, birthDate, photoUrl;

  factory HbUser.fromJson(Map<String, dynamic> j) => HbUser(
        id: j['id'] as int,
        name: (j['name'] ?? '') as String,
        username: (j['username'] ?? '') as String,
        email: (j['email'] ?? '') as String,
        role: (j['role'] ?? 'user') as String,
        phone: j['phone'] as String?,
        gender: j['gender'] as String?,
        birthDate: j['birth_date'] as String?,
        photoUrl: j['photo_url'] as String?,
      );
}
