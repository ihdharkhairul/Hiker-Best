import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import '../../core/config/app_config.dart';
import '../../core/theme/hb_palette.dart';

/// Gambar jaringan dengan host dinormalkan, placeholder, dan fallback ikon gunung.
class NetImage extends StatelessWidget {
  const NetImage(this.url, {super.key, this.height, this.width, this.radius = 0, this.fit = BoxFit.cover});
  final String? url;
  final double? height, width, radius;
  final BoxFit fit;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    final fixed = AppConfig.fixAssetUrl(url);
    Widget box(IconData i) => Container(
          width: width, height: height, color: p.surface2,
          child: Icon(i, color: p.mute, size: 32),
        );
    return ClipRRect(
      borderRadius: BorderRadius.circular(radius ?? 0),
      child: fixed == null
          ? box(Icons.landscape_outlined)
          : CachedNetworkImage(
              imageUrl: fixed, width: width, height: height, fit: fit,
              placeholder: (_, _) => Container(width: width, height: height, color: p.surface2),
              errorWidget: (_, _, _) => box(Icons.broken_image_outlined),
            ),
    );
  }
}
