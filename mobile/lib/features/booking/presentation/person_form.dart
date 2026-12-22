import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../../shared/widgets/hb_text_field.dart';
import '../data/booking_rules.dart';

const _genders = ['Laki-laki', 'Perempuan'];
const _bloods = ['A', 'B', 'AB', 'O'];
const _exps = ['Pemula', 'Menengah', 'Berpengalaman'];

/// Form data satu peserta (ketua atau anggota); isian identik dengan web.
class PersonForm extends StatefulWidget {
  const PersonForm({super.key, required this.draft, required this.onChanged, this.onCopyEmergency, this.duplicateNik = false});
  final PersonDraft draft;
  final VoidCallback onChanged;
  final VoidCallback? onCopyEmergency;
  final bool duplicateNik;

  @override
  State<PersonForm> createState() => _PersonFormState();
}

class _PersonFormState extends State<PersonForm> {
  PersonDraft get d => widget.draft;

  Widget _gap() => const SizedBox(height: 12);

  Widget _drop(String label, IconData icon, String? value, List<String> items, ValueChanged<String?> onChanged) =>
      DropdownButtonFormField<String>(
        initialValue: value,
        isExpanded: true,
        decoration: InputDecoration(labelText: label, prefixIcon: Icon(icon)),
        items: [for (final i in items) DropdownMenuItem(value: i, child: Text(i))],
        onChanged: (v) {
          setState(() => onChanged(v));
          widget.onChanged();
        },
      );

  @override
  Widget build(BuildContext context) {
    final nikBad = d.nik.text.isNotEmpty && !isValidNik(d.nik.text);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      _tf(HbTextField(controller: d.fullName, label: 'Nama sesuai KTP *', icon: Icons.badge_outlined, textInputAction: TextInputAction.next)),
      _gap(),
      TextField(
        controller: d.nik, keyboardType: TextInputType.number, maxLength: 16,
        inputFormatters: [FilteringTextInputFormatter.digitsOnly],
        onChanged: (_) {
          setState(() {});
          widget.onChanged();
        },
        decoration: InputDecoration(
          labelText: 'NIK (16 digit) *', prefixIcon: const Icon(Icons.numbers), counterText: '',
          errorText: widget.duplicateNik ? 'NIK ini sudah dipakai peserta lain.' : (nikBad ? 'NIK harus 16 angka.' : null),
        ),
      ),
      _gap(),
      _tf(HbTextField(controller: d.phone, label: 'No. HP *', icon: Icons.phone_outlined, keyboardType: TextInputType.phone)),
      _gap(),
      _tf(HbTextField(controller: d.email, label: 'Email', icon: Icons.mail_outline, keyboardType: TextInputType.emailAddress)),
      _gap(),
      Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Expanded(child: _tf(HbTextField(controller: d.age, label: 'Usia', keyboardType: TextInputType.number, maxLength: 3))),
        const SizedBox(width: 12),
        Expanded(child: _drop('Gol. darah', Icons.bloodtype_outlined, d.bloodType, _bloods, (v) => d.bloodType = v)),
      ]),
      _gap(),
      _drop('Jenis kelamin', Icons.wc_outlined, d.gender, _genders, (v) => d.gender = v),
      _gap(),
      _drop('Pengalaman mendaki', Icons.hiking, d.experience, _exps, (v) => d.experience = v),
      _gap(),
      _tf(HbTextField(controller: d.address, label: 'Alamat', icon: Icons.home_outlined, maxLines: 2)),
      const SizedBox(height: 16),
      Wrap(alignment: WrapAlignment.spaceBetween, crossAxisAlignment: WrapCrossAlignment.center, children: [
        const Text('Kontak darurat', style: TextStyle(fontWeight: FontWeight.w800)),
        if (widget.onCopyEmergency != null)
          TextButton(onPressed: () { widget.onCopyEmergency!(); setState(() {}); widget.onChanged(); }, child: const Text('Samakan dengan ketua')),
      ]),
      _tf(HbTextField(controller: d.emergencyName, label: 'Nama kontak darurat *', icon: Icons.contact_phone_outlined)),
      _gap(),
      _tf(HbTextField(controller: d.emergencyPhone, label: 'HP kontak darurat *', icon: Icons.phone_in_talk_outlined, keyboardType: TextInputType.phone)),
      _gap(),
      _tf(HbTextField(controller: d.emergencyRelation, label: 'Hubungan kontak darurat', helper: 'Orang tua, saudara, teman')),
      _gap(),
      _tf(HbTextField(controller: d.medicalNotes, label: 'Catatan medis', helper: 'Alergi, asma, riwayat penyakit, obat rutin', maxLines: 3)),
    ]);
  }

  /// Bungkus HbTextField agar perubahan teks memperbarui tombol Lanjut.
  Widget _tf(HbTextField f) => _Notify(controller: f.controller, onChanged: widget.onChanged, child: f);
}

class _Notify extends StatefulWidget {
  const _Notify({required this.controller, required this.onChanged, required this.child});
  final TextEditingController controller;
  final VoidCallback onChanged;
  final Widget child;
  @override
  State<_Notify> createState() => _NotifyState();
}

class _NotifyState extends State<_Notify> {
  @override
  void initState() {
    super.initState();
    widget.controller.addListener(widget.onChanged);
  }

  @override
  void dispose() {
    widget.controller.removeListener(widget.onChanged);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => widget.child;
}
