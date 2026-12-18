export const MOCK_CHECKLISTS = {
  tektok: [
    { group: "Kondisi Fisik & Kesehatan", items: ["Dalam kondisi sehat & tidak demam", "Sudah tidur minimal 7 jam", "Sudah makan berat sebelum berangkat", "Membawa obat pribadi"] },
    { group: "Perlengkapan Wajib", items: ["Sepatu gunung grip baik", "Daypack 20-30L", "Jas hujan / poncho", "Air minum min. 2 liter", "Headlamp + baterai cadangan", "Trash bag"] },
    { group: "Navigasi & Etika", items: ["HP penuh + powerbank", "Nomor darurat SAR tersimpan", "KTP/identitas dibawa", "Berkomitmen bawa turun sampah"] },
  ],
  camp: [
    { group: "Perlengkapan Camp", items: ["Carrier 40-60L ergonomis", "Tenda sesuai kapasitas & cuaca", "Sleeping bag sesuai suhu gunung", "Matras / sleeping pad", "Kompor portable + gas + nesting", "P3K lengkap"] },
    { group: "Perbekalan & Logistik", items: ["Air minum min. 3 liter", "Beras / mie instan / energy bar", "Pakaian thermal (base/mid/outer layer)"] },
    { group: "Navigasi & Administrasi", items: ["Peta offline & kompas", "KTP dibawa & registrasi pos", "Peluit darurat"] },
  ],
};

export const MOCK_EQUIPMENT = [
  { id: 1, name: "Tas Carrier 40-60L", category: "Wajib", desc: "Tas punggung besar untuk membawa perlengkapan", essential: true },
  { id: 2, name: "Tenda Kapasitas 2-3 Orang", category: "Wajib", desc: "Pelindung bermalam tahan angin & hujan", essential: true },
  { id: 3, name: "Sleeping Bag (-5°C)", category: "Wajib", desc: "Kantong tidur isolasi dingin di puncak", essential: true },
  { id: 4, name: "Headlamp + Baterai Cadangan", category: "Wajib", desc: "Penerangan summit attack dini hari", essential: true },
  { id: 5, name: "Jaket Tebal / Fleece", category: "Pakaian", desc: "Mid-layer penahan suhu dingin", essential: true },
  { id: 6, name: "Celana Quick-Dry Hiking", category: "Pakaian", desc: "Nyaman dan cepat kering saat hujan", essential: true },
  { id: 7, name: "Energy Bar & Coklat", category: "Logistik", desc: "Asupan kalori cepat di jalur", essential: true },
  { id: 8, name: "Kompor Portable + Gas", category: "Logistik", desc: "Memasak air dan makanan hangat", essential: true },
  { id: 9, name: "P3K, Betadine & Parasetamol", category: "Obat-obatan", desc: "Pertolongan pertama luka & demam", essential: true },
  { id: 10, name: "Peluit & Kompas Darurat", category: "Darurat", desc: "Sinyal posisi & navigasi tanpa sinyal", essential: true },
];

export const MOCK_REWARDS = [
  { name: "bronze_hiker", label: "Bronze Hiker", icon: "bronze", min: 1, max: 3, color: "#cd7f32", desc: "Pendaki pemula yang menaklukkan 1-3 gunung" },
  { name: "silver_hiker", label: "Silver Hiker", icon: "silver", min: 4, max: 7, color: "#94a3b8", desc: "Pendaki menengah yang menaklukkan 4-7 gunung" },
  { name: "gold_hiker", label: "Gold Hiker", icon: "gold", min: 8, max: 15, color: "#eab308", desc: "Pendaki berpengalaman dengan 8-15 puncak" },
  { name: "expert_hiker", label: "Expert Hiker", icon: "expert", min: 16, max: null, color: "#10b981", desc: "Pendaki expert dengan 16+ gunung tertaklukkan" },
];

export const MOCK_HISTORY = [
  { id: 1, mountain: "Gunung Ciremai", slug: "ciremai", altitude: 3078, date: "20 Okt 2026", trail: "Palutungan", type: "Tektok", cert: "HB-CERT-2026-733EB0" },
  { id: 2, mountain: "Gunung Papandayan", slug: "papandayan", altitude: 2665, date: "14 Agu 2026", trail: "Camp David", type: "Camp", cert: null },
];