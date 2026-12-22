import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/network/api_exception.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/net_image.dart';
import '../../../shared/widgets/state_views.dart';
import '../../auth/presentation/auth_controller.dart';
import '../../checklist/data/checklist_repository.dart';
import '../../destinations/data/destination_repository.dart';
import '../../destinations/data/mountain.dart';
import '../data/booking.dart';
import '../data/booking_repository.dart';
import '../data/booking_rules.dart';
import 'person_form.dart';

const _stepTitles = ['Pilih gunung', 'Cek kesiapan', 'Isi data', 'Konfirmasi'];

/// Wizard pemesanan izin 4 langkah (sama alurnya dengan web): gunung dan jenis, checklist wajib,
/// data ketua + anggota rombongan, lalu konfirmasi dan pembayaran.
class BookingWizardScreen extends ConsumerStatefulWidget {
  const BookingWizardScreen({super.key, this.presetSlug});
  final String? presetSlug;
  @override
  ConsumerState<BookingWizardScreen> createState() => _State();
}

class _State extends ConsumerState<BookingWizardScreen> {
  int _step = 1;
  int? _mountainId;
  String _type = 'tektok';
  Set<int> _checked = {};
  String? _hikeDate, _endDate, _trail;
  int _participants = 1;
  String _pay = 'qris';
  bool _agree = false, _busy = false;
  String? _error;
  int? _openMember = 0;
  late final PersonDraft _leader;
  final List<PersonDraft> _memberStore = [];

  @override
  void initState() {
    super.initState();
    final u = ref.read(authControllerProvider).user;
    _leader = PersonDraft(name: u?.name ?? '', phone: u?.phone ?? '', email: u?.email ?? '');
  }

  @override
  void dispose() {
    _leader.dispose();
    for (final m in _memberStore) {
      m.dispose();
    }
    super.dispose();
  }

  /// Anggota rombongan = jumlah peserta - 1. Isian tetap tersimpan bila jumlah diturunkan lalu dinaikkan.
  List<PersonDraft> get _members {
    final n = _participants - 1;
    while (_memberStore.length < n) {
      _memberStore.add(PersonDraft());
    }
    return _memberStore.take(n).toList();
  }

  Mountain? _selected(List<Mountain> all) {
    if (_mountainId != null) return all.where((m) => m.id == _mountainId).firstOrNull;
    final pre = all.where((m) => m.slug == widget.presetSlug && m.isOpen).firstOrNull;
    return pre;
  }

  void _refresh() => setState(() {});

  bool _ok1(Mountain? sel) =>
      sel != null && _hikeDate != null && _hikeDate!.compareTo(todayWib()) >= 0 &&
      (_type == 'tektok' || _endDate == null || _endDate!.compareTo(_hikeDate!) >= 0) && _participants >= 1;

  bool _ok3() {
    final all = [_leader, ..._members];
    return all.every((p) => p.isComplete) && duplicateNiks(all).isEmpty;
  }

  Future<void> _pickDate({required bool end}) async {
    final min = DateTime.parse(end ? (_hikeDate ?? todayWib()) : todayWib());
    final initial = DateTime.tryParse((end ? _endDate : _hikeDate) ?? '') ?? min;
    final d = await showDatePicker(
      context: context, initialDate: initial.isBefore(min) ? min : initial, firstDate: min,
      lastDate: min.add(const Duration(days: 365)), helpText: end ? 'Tanggal turun' : 'Tanggal naik',
    );
    if (d == null) return;
    setState(() {
      if (end) {
        _endDate = toApiDate(d);
      } else {
        _hikeDate = toApiDate(d);
        if (_endDate != null && _endDate!.compareTo(_hikeDate!) < 0) _endDate = null;
      }
    });
  }

  Future<void> _submit(Mountain sel) async {
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      final b = await ref.read(bookingRepositoryProvider).create(buildBookingPayload(
            mountainId: sel.id, type: _type, checklist: _checked.toList(), payment: _pay,
            hikeDate: _hikeDate!, hikeEndDate: _endDate, trail: _trail, participants: _participants,
            leader: _leader, members: _members,
          ));
      ref.invalidate(bookingListProvider);
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Booking berhasil! Menunggu konfirmasi admin.')));
      context.go('/booking/${b.id}');
    } on ApiException catch (e) {
      setState(() {
        _error = e.fieldErrors.isEmpty ? e.message : e.fieldErrors.values.toSet().join('\n');
        _busy = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final mountains = ref.watch(allMountainsProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Pesan Izin Pendakian')),
      body: mountains.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => ErrorState(error: e, onRetry: () => ref.invalidate(allMountainsProvider)),
        data: (all) {
          final sel = _selected(all);
          final can = switch (_step) { 1 => _ok1(sel), 2 => _requiredMissing == 0 && _reqLoaded, 3 => _ok3(), _ => _agree };
          return Column(children: [
            _Header(step: _step),
            Expanded(
              child: ListView(padding: const EdgeInsets.fromLTRB(16, 8, 16, 24), children: [
                if (_step == 1) ..._step1(all, sel),
                if (_step == 2) ..._step2(),
                if (_step == 3) ..._step3(),
                if (_step == 4 && sel != null) ..._step4(sel),
              ]),
            ),
            SafeArea(
              top: false,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
                child: Row(children: [
                  Expanded(
                    child: OutlinedButton(
                      onPressed: _busy ? null : () => _step > 1 ? setState(() => _step--) : context.pop(),
                      child: Text(_step > 1 ? 'Kembali' : 'Batal'),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    flex: 2,
                    child: _step < 4
                        ? FilledButton(onPressed: can ? () => setState(() => _step++) : null, child: const Text('Lanjut'))
                        : FilledButton(
                            onPressed: can && !_busy && sel != null ? () => _submit(sel) : null,
                            child: _busy
                                ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2.4, color: Colors.white))
                                : const Text('Konfirmasi booking'),
                          ),
                  ),
                ]),
              ),
            ),
          ]);
        },
      ),
    );
  }

  // ---- Langkah 1
  List<Widget> _step1(List<Mountain> all, Mountain? sel) {
    final p = context.hb;
    return [
      Text('Pilih gunung', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
      const SizedBox(height: 8),
      for (final m in all)
        Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: Opacity(
            opacity: m.isOpen ? 1 : .5,
            child: Material(
              color: p.surface, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14), side: BorderSide(color: sel?.id == m.id ? p.trail : p.line, width: sel?.id == m.id ? 2 : 1)),
              clipBehavior: Clip.antiAlias,
              child: InkWell(
                onTap: m.isOpen ? () => setState(() { _mountainId = m.id; _trail = null; }) : null,
                child: Row(children: [
                  NetImage(m.thumbnailUrl, width: 80, height: 72),
                  Expanded(child: Padding(
                    padding: const EdgeInsets.all(10),
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(m.name, style: const TextStyle(fontWeight: FontWeight.w800)),
                      Text('${m.altitude} mdpl · ${formatRupiah(m.ticketPrice)}${m.isOpen ? '' : ' · tidak dibuka'}', style: TextStyle(color: p.mute, fontSize: 12)),
                    ]),
                  )),
                  if (sel?.id == m.id) Padding(padding: const EdgeInsets.only(right: 12), child: Icon(Icons.check_circle, color: p.trail)),
                ]),
              ),
            ),
          ),
        ),
      const SizedBox(height: 12),
      Text('Jenis pendakian', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
      const SizedBox(height: 8),
      Row(children: [
        for (final (v, l, d, i) in const [('tektok', 'Tektok', 'Naik dan turun di hari yang sama', Icons.bolt), ('camp', 'Camp', 'Bermalam di gunung', Icons.cabin)])
          Expanded(
            child: Padding(
              padding: EdgeInsets.only(right: v == 'tektok' ? 8 : 0),
              child: HbCard(
                onTap: () => setState(() { if (_type != v) { _type = v; _checked = {}; } }),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Icon(i, color: _type == v ? p.trail : p.mute),
                  const SizedBox(height: 4),
                  Text(l, style: TextStyle(fontWeight: FontWeight.w800, color: _type == v ? p.trail : p.ink)),
                  Text(d, style: TextStyle(color: p.mute, fontSize: 12)),
                ]),
              ),
            ),
          ),
      ]),
      const SizedBox(height: 16),
      _DateField(label: 'Tanggal naik *', value: _hikeDate, onTap: () => _pickDate(end: false)),
      if (_type == 'camp') ...[const SizedBox(height: 12), _DateField(label: 'Tanggal turun', value: _endDate, onTap: () => _pickDate(end: true))],
      const SizedBox(height: 12),
      Row(children: [
        const Expanded(child: Text('Jumlah peserta *', style: TextStyle(fontWeight: FontWeight.w700))),
        IconButton.outlined(tooltip: 'Kurangi peserta', onPressed: _participants > 1 ? () => setState(() => _participants--) : null, icon: const Icon(Icons.remove)),
        SizedBox(width: 44, child: Text('$_participants', textAlign: TextAlign.center, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800))),
        IconButton.outlined(tooltip: 'Tambah peserta', onPressed: _participants < 100 ? () => setState(() => _participants++) : null, icon: const Icon(Icons.add)),
      ]),
      if (sel != null && sel.trails.isNotEmpty) ...[
        const SizedBox(height: 12),
        DropdownButtonFormField<String>(
          initialValue: _trail, isExpanded: true,
          decoration: const InputDecoration(labelText: 'Jalur pendakian', prefixIcon: Icon(Icons.route_outlined)),
          items: [for (final t in sel.trails) DropdownMenuItem(value: t, child: Text(t))],
          onChanged: (v) => setState(() => _trail = v),
        ),
      ],
    ];
  }

  // ---- Langkah 2
  List<ChecklistItemModel> get _requiredItems =>
      ref.watch(checklistForTypeProvider(_type)).value?.where((i) => i.required).toList() ?? const [];
  bool get _reqLoaded => ref.watch(checklistForTypeProvider(_type)).hasValue;
  int get _requiredMissing => _requiredItems.where((i) => !_checked.contains(i.id)).length;

  List<Widget> _step2() {
    final p = context.hb;
    final async = ref.watch(checklistForTypeProvider(_type));
    return [
      Text('Centang semua item wajib untuk pendakian ${_type == 'camp' ? 'camp' : 'tektok'}.', style: TextStyle(color: p.mute)),
      const SizedBox(height: 12),
      async.when(
        loading: () => const Center(child: Padding(padding: EdgeInsets.all(24), child: CircularProgressIndicator())),
        error: (e, _) => ErrorState(error: e, onRetry: () => ref.invalidate(checklistForTypeProvider(_type))),
        data: (items) {
          final req = items.where((i) => i.required).toList();
          final done = req.length - _requiredMissing;
          return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            LinearProgressIndicator(value: req.isEmpty ? 1 : done / req.length, minHeight: 6, borderRadius: BorderRadius.circular(6), backgroundColor: p.surface2, color: p.ok),
            const SizedBox(height: 6),
            Text(_requiredMissing == 0 ? 'Semua item wajib sudah dicentang.' : '$_requiredMissing item wajib belum dicentang.', style: TextStyle(color: p.mute, fontWeight: FontWeight.w600)),
            for (final it in items)
              CheckboxListTile(
                contentPadding: EdgeInsets.zero, controlAffinity: ListTileControlAffinity.leading,
                value: _checked.contains(it.id), title: Text(it.item),
                subtitle: it.required ? Text('Wajib', style: TextStyle(color: p.warn, fontSize: 12, fontWeight: FontWeight.w700)) : null,
                onChanged: (v) => setState(() => v == true ? _checked.add(it.id) : _checked.remove(it.id)),
              ),
          ]);
        },
      ),
    ];
  }

  // ---- Langkah 3
  List<Widget> _step3() {
    final p = context.hb;
    final members = _members;
    final dup = duplicateNiks([_leader, ...members]);
    final done = members.where((m) => m.isComplete).length;
    return [
      Text('Data ketua (peserta 1)', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
      Text('Isi sesuai KTP. Data dipakai untuk izin pendakian dan keselamatan.', style: TextStyle(color: p.mute)),
      const SizedBox(height: 12),
      PersonForm(draft: _leader, onChanged: _refresh, duplicateNik: dup.contains(_leader.nik.text)),
      if (members.isNotEmpty) ...[
        const SizedBox(height: 24),
        Text('Anggota rombongan', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
        Text('Lengkapi data $_participants peserta dengan data selengkap ketua.', style: TextStyle(color: p.mute)),
        const SizedBox(height: 8),
        Row(children: [
          Expanded(child: LinearProgressIndicator(value: done / members.length, minHeight: 6, borderRadius: BorderRadius.circular(6), backgroundColor: p.surface2, color: p.ok)),
          const SizedBox(width: 10),
          Text('$done/${members.length} lengkap', style: TextStyle(color: p.mute, fontWeight: FontWeight.w700, fontSize: 12)),
        ]),
        const SizedBox(height: 8),
        for (var i = 0; i < members.length; i++)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: HbCard(
              padding: EdgeInsets.zero,
              child: Theme(
                data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
                child: ExpansionTile(
                  key: PageStorageKey('anggota-$i'),
                  initiallyExpanded: _openMember == i,
                  onExpansionChanged: (o) => _openMember = o ? i : (_openMember == i ? null : _openMember),
                  leading: CircleAvatar(
                    backgroundColor: members[i].isComplete && !dup.contains(members[i].nik.text) ? p.ok : p.surface2,
                    child: members[i].isComplete && !dup.contains(members[i].nik.text)
                        ? Icon(Icons.check, color: p.paper, size: 18)
                        : Text('${i + 2}', style: TextStyle(color: p.ink, fontWeight: FontWeight.w800)),
                  ),
                  title: Text(members[i].fullName.text.trim().isEmpty ? 'Peserta ${i + 2}' : members[i].fullName.text.trim(), style: const TextStyle(fontWeight: FontWeight.w800)),
                  subtitle: Text(
                    dup.contains(members[i].nik.text) ? 'NIK sama dengan peserta lain' : members[i].isComplete ? 'Data lengkap' : 'Belum lengkap',
                    style: TextStyle(color: dup.contains(members[i].nik.text) ? p.danger : (members[i].isComplete ? p.ok : p.mute), fontSize: 12, fontWeight: FontWeight.w600),
                  ),
                  childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                  children: [PersonForm(draft: members[i], onChanged: _refresh, onCopyEmergency: () => members[i].copyEmergencyFrom(_leader), duplicateNik: dup.contains(members[i].nik.text))],
                ),
              ),
            ),
          ),
      ],
      if (!_ok3())
        Padding(
          padding: const EdgeInsets.only(top: 8),
          child: Text(dup.isNotEmpty ? 'Ada NIK yang sama antar peserta. Periksa kembali.' : 'Lengkapi data ketua dan semua anggota untuk lanjut.', style: TextStyle(color: p.mute, fontWeight: FontWeight.w600)),
        ),
    ];
  }

  // ---- Langkah 4
  List<Widget> _step4(Mountain sel) {
    final p = context.hb;
    final members = _members;
    Widget row(String k, String v) => Padding(
          padding: const EdgeInsets.symmetric(vertical: 5),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Expanded(flex: 4, child: Text(k, style: TextStyle(color: p.mute))),
            Expanded(flex: 6, child: Text(v, textAlign: TextAlign.right, style: const TextStyle(fontWeight: FontWeight.w700))),
          ]),
        );
    return [
      HbCard(
        child: Column(children: [
          row('Gunung', sel.name),
          row('Jenis', _type == 'camp' ? 'Camp' : 'Tektok'),
          row('Tanggal', _type == 'camp' && _endDate != null ? '${formatDate(_hikeDate)} s/d ${formatDate(_endDate)}' : formatDate(_hikeDate)),
          if (_trail != null) row('Jalur', _trail!),
          row('Peserta', '$_participants orang'),
          row('Pendaki utama', '${_leader.fullName.text} (${_leader.phone.text})'),
          row('Kontak darurat', '${_leader.emergencyName.text} (${_leader.emergencyPhone.text})'),
          if (members.isNotEmpty) ...[
            const Divider(height: 20),
            Align(alignment: Alignment.centerLeft, child: Text('Rombongan ($_participants orang)', style: TextStyle(color: p.mute))),
            for (final (i, person) in [_leader, ...members].indexed)
              row('${i + 1}. ${person.fullName.text}${i == 0 ? ' (ketua)' : ''}', 'NIK ${maskNik(person.nik.text)}'),
          ],
          const Divider(height: 20),
          Row(children: [
            const Expanded(child: Text('Total tiket', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16))),
            Text(formatRupiah(sel.ticketPrice * _participants), style: TextStyle(color: p.trail, fontWeight: FontWeight.w800, fontSize: 18)),
          ]),
        ]),
      ),
      const SizedBox(height: 16),
      Text('Metode pembayaran', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
      const SizedBox(height: 8),
      Wrap(spacing: 8, runSpacing: 8, children: [
        for (final e in paymentLabels.entries)
          ChoiceChip(label: Text(e.value), selected: _pay == e.key, onSelected: (_) => setState(() => _pay = e.key)),
      ]),
      const SizedBox(height: 8),
      CheckboxListTile(
        contentPadding: EdgeInsets.zero, controlAffinity: ListTileControlAffinity.leading,
        value: _agree, onChanged: (v) => setState(() => _agree = v ?? false),
        title: const Text('Saya menyetujui syarat dan ketentuan HikerBest dan data di atas benar.'),
        subtitle: TextButton(style: TextButton.styleFrom(padding: EdgeInsets.zero, alignment: Alignment.centerLeft, minimumSize: const Size(0, 32)), onPressed: () => context.push('/akun/syarat'), child: const Text('Baca syarat dan ketentuan')),
      ),
      if (_error != null)
        Container(
          margin: const EdgeInsets.only(top: 8), padding: const EdgeInsets.all(12), width: double.infinity,
          decoration: BoxDecoration(color: p.danger.withValues(alpha: .12), borderRadius: BorderRadius.circular(10)),
          child: Text(_error!, style: TextStyle(color: p.danger, fontWeight: FontWeight.w600)),
        ),
    ];
  }
}

class _Header extends StatelessWidget {
  const _Header({required this.step});
  final int step;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 4, 16, 8),
      child: Row(children: [
        for (var i = 0; i < 4; i++)
          Expanded(
            child: Semantics(
              label: 'Langkah ${i + 1}: ${_stepTitles[i]}',
              child: Column(children: [
                CircleAvatar(
                  radius: 14, backgroundColor: step > i ? p.forest : p.surface2,
                  child: step > i + 1 ? Icon(Icons.check, size: 16, color: p.paper) : Text('${i + 1}', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: step > i ? p.paper : p.mute)),
                ),
                const SizedBox(height: 4),
                Text(_stepTitles[i], textAlign: TextAlign.center, style: TextStyle(fontSize: 11, fontWeight: step == i + 1 ? FontWeight.w800 : FontWeight.w600, color: step >= i + 1 ? p.ink : p.mute)),
              ]),
            ),
          ),
      ]),
    );
  }
}

class _DateField extends StatelessWidget {
  const _DateField({required this.label, required this.value, required this.onTap});
  final String label;
  final String? value;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => InkWell(
        onTap: onTap,
        child: InputDecorator(
          decoration: InputDecoration(labelText: label, prefixIcon: const Icon(Icons.event_outlined)),
          child: Text(value == null ? 'Pilih tanggal' : formatDate(value), style: TextStyle(color: value == null ? context.hb.mute : null)),
        ),
      );
}
