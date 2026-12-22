import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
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
        loading: () => loading ?? Skeleton.list(),
        error: (e, _) => RefreshIndicator(
          onRefresh: onRefresh,
          child: LayoutBuilder(
            builder: (_, c) => SingleChildScrollView(
              physics: const AlwaysScrollableScrollPhysics(),
              child: SizedBox(height: c.maxHeight, child: ErrorState(error: e, onRetry: onRefresh)),
            ),
          ),
        ),
        data: (d) => RefreshIndicator(onRefresh: onRefresh, child: builder(d)),
      );
}
