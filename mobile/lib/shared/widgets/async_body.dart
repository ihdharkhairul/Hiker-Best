import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'panel_page.dart';
import 'skeleton.dart';
import 'state_views.dart';

/// Pola standar layar data: skeleton saat memuat, ErrorState + coba lagi, dan tarik-untuk-segarkan.
class AsyncBody<T> extends StatelessWidget {
  const AsyncBody({super.key, required this.value, required this.onRefresh, required this.builder, this.loading});
  final AsyncValue<T> value;
  final Future<void> Function() onRefresh;
  final Widget Function(T data) builder;
  final Widget? loading;

  @override
  Widget build(BuildContext context) => value.when(
        skipLoadingOnRefresh: true,
        loading: () => loading ?? PanelList(children: [Skeleton.list()]),
        error: (e, _) => RefreshIndicator(
          onRefresh: onRefresh,
          child: PanelList(children: [ErrorState(error: e, onRetry: onRefresh)]),
        ),
        data: (d) {
          final w = builder(d);
          // Keadaan kosong dibungkus daftar berpadding supaya tidak menempel ke tepi layar dan tetap bisa ditarik untuk menyegarkan.
          return RefreshIndicator(onRefresh: onRefresh, child: w is EmptyState ? PanelList(children: [w]) : w);
        },
      );
}
