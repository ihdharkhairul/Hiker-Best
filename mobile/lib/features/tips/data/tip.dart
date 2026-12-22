import '../../../core/utils/json.dart';

const tipCategories = ['Semua', 'Persiapan', 'Peralatan', 'Survival', 'Kesehatan', 'Darurat'];

class Tip {
  const Tip({required this.id, required this.title, required this.slug, required this.category, this.thumbnailUrl, this.content, this.author, this.views = 0, this.createdAt});
  final int id, views;
  final String title, slug, category;
  final String? thumbnailUrl, content, author, createdAt;

  factory Tip.fromJson(Map<String, dynamic> j) => Tip(
        id: toInt(j['id']),
        title: (j['title'] ?? '').toString(),
        slug: (j['slug'] ?? '').toString(),
        category: (j['category'] ?? '').toString(),
        thumbnailUrl: j['thumbnail_url'] as String?,
        content: j['content'] as String?,
        author: asMap(j['author'])['name'] as String?,
        views: toInt(j['views']),
        createdAt: j['created_at'] as String?,
      );

  /// Isi artikel: baris kosong memisahkan paragraf (aturan sama dengan web).
  List<String> get paragraphs =>
      (content ?? '').split(RegExp(r'\n\s*\n')).map((p) => p.trim()).where((p) => p.isNotEmpty).toList();
}

class TipDetail {
  const TipDetail(this.tip, this.related);
  final Tip tip;
  final List<Tip> related;
}
