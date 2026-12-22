import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import '../../core/config/app_config.dart';
import '../../core/theme/hb_palette.dart';
import '../../core/utils/formatters.dart';

class UserAvatar extends StatelessWidget {
  const UserAvatar({super.key, required this.name, this.photoUrl, this.radius = 32});
  final String name;
  final String? photoUrl;
  final double radius;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    final url = AppConfig.fixAssetUrl(photoUrl);
    final fallback = Text(initials(name), style: TextStyle(color: p.forest, fontWeight: FontWeight.w800, fontSize: radius * .6));
    return CircleAvatar(
      radius: radius,
      backgroundColor: p.surface2,
      child: url == null
          ? fallback
          : ClipOval(
              child: CachedNetworkImage(
                imageUrl: url, width: radius * 2, height: radius * 2, fit: BoxFit.cover,
                errorWidget: (_, _, _) => fallback,
              ),
            ),
    );
  }
}
