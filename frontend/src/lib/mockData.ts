export interface Mountain {
  id: number;
  name: string;
  slug: string;
  location: string;
  city: string;
  altitude: number;
  difficulty: "Mudah" | "Sedang" | "Sulit" | "Sangat Sulit";
  description: string;
  trails: string[];
  est_duration: string;
  ticket_price: number;
  quota: number;
  status: "open" | "closed";
  thumbnail_url: string;
  gallery: string[];
  is_featured: boolean;
  weather: {
    temperature: number;
    humidity: number;
    wind_speed: number;
    condition: string;
    is_safe: boolean;
    record_date: string;
  };
}

export interface TipArticle {
  id: number;
  title: string;
  slug: string;
  category: "Persiapan" | "Peralatan" | "Survival" | "Kesehatan" | "Darurat";
  views: number;
  created_at: string;
  excerpt: string;
  content: string[];
  highlights: string[];
}

export interface MockUser {
  name: string;
  username: string;
  email: string;
  role: "admin" | "user";
}

export const MOCK_STATS = {
  mountains: 12,
  users: 480,
  bookings: 1290,
  certificates: 860,
};

export const MOCK_MOUNTAINS: Mountain[] = [
  {
    id: 1, name: "Gunung Ciremai", slug: "ciremai",
    location: "Taman Nasional Gunung Ciremai", city: "Kuningan / Majalengka",
    altitude: 3078, difficulty: "Sulit",
    description: "Gunung Ciremai adalah gunung tertinggi di Jawa Barat dengan ketinggian 3.078 mdpl. Memiliki kawah aktif dan pemandangan yang menakjubkan.",
    trails: ["Palutungan", "Linggarjati", "Apuy"], est_duration: "12-16 jam",
    ticket_price: 25000, quota: 100, status: "open",
    thumbnail_url: "/assets/uploads/mountains/mountain_1781361958.jpg",
    gallery: ["/assets/uploads/mountains/mountain_1781361958.jpg", "/assets/uploads/mountains/mountain_1781204299.jpg", "/assets/uploads/mountains/mountain_1781237773.jpg"],
    is_featured: true,
    weather: { temperature: 18.5, humidity: 75, wind_speed: 12, condition: "Berawan", is_safe: true, record_date: "12 Des 2026" },
  },
  {
    id: 2, name: "Gunung Papandayan", slug: "papandayan",
    location: "Garut, Jawa Barat", city: "Garut",
    altitude: 2665, difficulty: "Sedang",
    description: "Gunung Papandayan terkenal dengan kawah aktif yang masih mengepul serta hutan mati yang indah.",
    trails: ["Camp David", "Pangulinan"], est_duration: "6-8 jam",
    ticket_price: 20000, quota: 150, status: "open",
    thumbnail_url: "/assets/uploads/mountains/mountain_1781362348.jpg",
    gallery: ["/assets/uploads/mountains/mountain_1781362348.jpg", "/assets/uploads/mountains/mountain_1781204364.jpg"],
    is_featured: false,
    weather: { temperature: 20, humidity: 70, wind_speed: 8.5, condition: "Cerah", is_safe: true, record_date: "12 Des 2026" },
  },
  {
    id: 3, name: "Gunung Cikuray", slug: "cikuray",
    location: "Garut, Jawa Barat", city: "Garut",
    altitude: 2821, difficulty: "Sulit",
    description: "Gunung Cikuray dikenal dengan lautan awan dan sunrise yang memukau.",
    trails: ["Pemancar", "Kiara Janggot", "Bayongbong"], est_duration: "8-10 jam",
    ticket_price: 15000, quota: 80, status: "open",
    thumbnail_url: "/assets/uploads/mountains/mountain_1781361939.jpg",
    gallery: ["/assets/uploads/mountains/mountain_1781361939.jpg", "/assets/uploads/mountains/mountain_1781236595.jpg"],
    is_featured: true,
    weather: { temperature: 17, humidity: 80, wind_speed: 15, condition: "Mendung", is_safe: true, record_date: "12 Des 2026" },
  },
  {
    id: 4, name: "Gunung Gede Pangrango", slug: "gede-pangrango",
    location: "Taman Nasional Gede Pangrango", city: "Cianjur / Sukabumi / Bogor",
    altitude: 2958, difficulty: "Sedang",
    description: "Salah satu taman nasional paling populer di Indonesia dengan keanekaragaman hayati tinggi dan Alun-alun Surya Kencana.",
    trails: ["Cibodas", "Gunung Putri", "Selabintana"], est_duration: "8-10 jam",
    ticket_price: 27500, quota: 300, status: "open",
    thumbnail_url: "/assets/uploads/mountains/mountain_1781362116.jpg",
    gallery: ["/assets/uploads/mountains/mountain_1781362116.jpg", "/assets/uploads/mountains/gallery_4_1781237172_0.jpg"],
    is_featured: true,
    weather: { temperature: 16.5, humidity: 82, wind_speed: 10, condition: "Berawan", is_safe: true, record_date: "12 Des 2026" },
  },
  {
    id: 5, name: "Gunung Manglayang", slug: "manglayang",
    location: "Bandung, Jawa Barat", city: "Bandung / Sumedang",
    altitude: 1818, difficulty: "Mudah",
    description: "Gunung yang cocok untuk pemula dengan akses mudah dari Kota Bandung.",
    trails: ["Barubereum", "Batu Kuda"], est_duration: "4-6 jam",
    ticket_price: 10000, quota: 200, status: "open",
    thumbnail_url: "/assets/uploads/mountains/mountain_1781362245.jpg",
    gallery: ["/assets/uploads/mountains/mountain_1781362245.jpg", "/assets/uploads/mountains/mountain_1781236852.jpg"],
    is_featured: false,
    weather: { temperature: 21, humidity: 68, wind_speed: 7, condition: "Cerah", is_safe: true, record_date: "12 Des 2026" },
  },
  {
    id: 6, name: "Gunung Galunggung", slug: "galunggung",
    location: "Tasikmalaya, Jawa Barat", city: "Tasikmalaya",
    altitude: 2168, difficulty: "Sedang",
    description: "Gunung Galunggung terkenal dengan danau kawah yang berwarna tosca indah.",
    trails: ["Tangga Kuning", "Cipanas"], est_duration: "5-7 jam",
    ticket_price: 20000, quota: 120, status: "open",
    thumbnail_url: "/assets/uploads/mountains/mountain_1781362088.jpg",
    gallery: ["/assets/uploads/mountains/mountain_1781362088.jpg", "/assets/uploads/mountains/mountain_1781237839.jpg"],
    is_featured: false,
    weather: { temperature: 20.5, humidity: 74, wind_speed: 9, condition: "Cerah", is_safe: true, record_date: "12 Des 2026" },
  },
  {
    id: 7, name: "Gunung Burangrang", slug: "burangrang",
    location: "Purwakarta, Jawa Barat", city: "Purwakarta / Bandung Barat",
    altitude: 2064, difficulty: "Sedang",
    description: "Gunung Burangrang menawarkan trek yang cukup menantang dengan pemandangan Gunung Tangkuban Perahu.",
    trails: ["Legok Haji", "Komando"], est_duration: "6-8 jam",
    ticket_price: 10000, quota: 80, status: "open",
    thumbnail_url: "/assets/uploads/mountains/mountain_1781361790.jpg",
    gallery: ["/assets/uploads/mountains/mountain_1781361790.jpg", "/assets/uploads/mountains/mountain_1781237932.jpg"],
    is_featured: false,
    weather: { temperature: 19, humidity: 77, wind_speed: 11, condition: "Berawan", is_safe: true, record_date: "12 Des 2026" },
  },
  {
    id: 8, name: "Gunung Puntang", slug: "puntang",
    location: "Bandung Selatan, Jawa Barat", city: "Bandung",
    altitude: 2223, difficulty: "Sedang",
    description: "Gunung Puntang berada di kawasan hutan pinus dengan udara yang sangat segar.",
    trails: ["Buper Puntang"], est_duration: "5-7 jam",
    ticket_price: 15000, quota: 100, status: "open",
    thumbnail_url: "/assets/uploads/mountains/mountain_1781362394.jpg",
    gallery: ["/assets/uploads/mountains/mountain_1781362394.jpg"],
    is_featured: true,
    weather: { temperature: 18, humidity: 78, wind_speed: 8, condition: "Cerah", is_safe: true, record_date: "12 Des 2026" },
  },
  {
    id: 9, name: "Gunung Malabar", slug: "malabar",
    location: "Pangalengan, Bandung Selatan", city: "Bandung",
    altitude: 2343, difficulty: "Sedang",
    description: "Gunung Malabar dikelilingi perkebunan teh Malabar yang indah dengan pemandangan Situ Cileunca.",
    trails: ["Puncak Mega", "Cipelah"], est_duration: "7-9 jam",
    ticket_price: 12000, quota: 80, status: "open",
    thumbnail_url: "/assets/uploads/mountains/mountain_1781362173.jpg",
    gallery: ["/assets/uploads/mountains/mountain_1781362173.jpg"],
    is_featured: true,
    weather: { temperature: 17.5, humidity: 80, wind_speed: 10, condition: "Berkabut", is_safe: true, record_date: "12 Des 2026" },
  },
  {
    id: 10, name: "Gunung Salak", slug: "salak",
    location: "Taman Nasional Gunung Halimun-Salak", city: "Bogor / Sukabumi",
    altitude: 2211, difficulty: "Sulit",
    description: "Gunung Salak dikenal dengan jalur yang licin dan berkabut lebat.",
    trails: ["Cidahu", "Cimelati", "Pasir Reungit"], est_duration: "8-12 jam",
    ticket_price: 20000, quota: 60, status: "open",
    thumbnail_url: "/assets/uploads/mountains/mountain_1781362588.jpg",
    gallery: ["/assets/uploads/mountains/mountain_1781362588.jpg"],
    is_featured: false,
    weather: { temperature: 18, humidity: 88, wind_speed: 14, condition: "Berkabut", is_safe: false, record_date: "12 Des 2026" },
  },
  {
    id: 11, name: "Gunung Putri", slug: "putri",
    location: "Lembang, Bandung Barat", city: "Bandung Barat",
    altitude: 2080, difficulty: "Mudah",
    description: "Gunung Putri atau Gunung Lembang merupakan salah satu tujuan hiking populer dekat Bandung.",
    trails: ["Jayagiri Lembang"], est_duration: "3-5 jam",
    ticket_price: 10000, quota: 150, status: "open",
    thumbnail_url: "/assets/uploads/mountains/mountain_1781362533.jpg",
    gallery: ["/assets/uploads/mountains/mountain_1781362533.jpg"],
    is_featured: false,
    weather: { temperature: 19.5, humidity: 72, wind_speed: 6, condition: "Cerah", is_safe: true, record_date: "12 Des 2026" },
  },
  {
    id: 12, name: "Gunung Bangkok", slug: "bentaraja",
    location: "Purwakarta, Jawa Barat", city: "Purwakarta",
    altitude: 975, difficulty: "Sedang",
    description: "Gunung Bangkok menawarkan pemandangan ikonik Waduk Jatiluhur dari ketinggian dengan jalur pendakian berbatu yang menantang.",
    trails: ["Jalur Satria", "Jalur Pasir"], est_duration: "2-3 jam",
    ticket_price: 15000, quota: 200, status: "open",
    thumbnail_url: "/assets/uploads/mountains/mountain_1781361874.jpg",
    gallery: ["/assets/uploads/mountains/mountain_1781361874.jpg"],
    is_featured: true,
    weather: { temperature: 23, humidity: 65, wind_speed: 9, condition: "Cerah", is_safe: true, record_date: "12 Des 2026" },
  },
];

export const MOCK_TIPS: TipArticle[] = [
  {
    id: 1, title: "10 Persiapan Wajib Sebelum Mendaki Gunung", slug: "10-persiapan-wajib-mendaki",
    category: "Persiapan", views: 420, created_at: "12 Jun 2026",
    excerpt: "Perlengkapan yang salah atau kurang bisa mengubah pendakian menyenangkan menjadi berisiko.",
    content: [
      "Setiap item memiliki fungsi spesifik yang mendukung keselamatanmu di gunung. Gunakan carrier 45-65L untuk pendakian 2-3 hari dan pastikan beban tidak melebihi 30% berat badan.",
      "Pro tip: Masukkan semua isi carrier ke dalam trash bag plastik untuk proteksi hujan maksimal.",
    ],
    highlights: ["Peta & Kompas / GPS", "Headlamp + baterai cadangan", "P3K lengkap", "Shelter darurat (bivak/ponco)", "Pakaian thermal & raincoat", "Water filter & extra food"],
  },
  {
    id: 2, title: "Daftar Peralatan Wajib Pendaki Pemula", slug: "daftar-peralatan-wajib-pemula",
    category: "Peralatan", views: 315, created_at: "12 Jun 2026",
    excerpt: "Pastikan Anda memiliki peralatan memadai sesuai tipe pendakian tektok atau camping.",
    content: [
      "Barang yang sering dipakai seperti jas hujan, snack, dan air minum harus diletakkan di kompartemen teratas atau saku samping carrier agar mudah dijangkau.",
    ],
    highlights: ["Tas carrier 40-60L", "Sleeping bag sesuai suhu gunung", "Matras isolasi dingin", "Sepatu hiking anti-slip", "Sistem layer pakaian"],
  },
  {
    id: 3, title: "Teknik Survival Dasar di Alam Bebas", slug: "teknik-survival-dasar-gunung",
    category: "Survival", views: 280, created_at: "12 Jun 2026",
    excerpt: "Pelajari navigasi dasar, mencari sumber air bersih, dan membuat shelter darurat.",
    content: [
      "Jika terpaksa bermalam tanpa tenda, cari area terlindung dari angin di balik batu besar atau pohon rapat. Gunakan ponco sebagai atap dan daun kering sebagai alas isolasi.",
      "Aturan #1 jika tersesat: STOP — Stop (berhenti), Think (berpikir), Observe (amati), Plan (rencanakan).",
    ],
    highlights: ["Identifikasi 2-3 landmark", "Bawa kompas fisik", "Download peta offline", "Catat titik sumber air"],
  },
  {
    id: 4, title: "Menjaga Kesehatan Selama Pendakian", slug: "menjaga-kesehatan-selama-pendakian",
    category: "Kesehatan", views: 264, created_at: "12 Jun 2026",
    excerpt: "Kenali pencegahan hipotermia dan Altitude Mountain Sickness (AMS) sejak dini.",
    content: [
      "Hipotermia terjadi ketika suhu inti tubuh turun drastis akibat basah dan angin kencang. AMS biasanya muncul di atas 2.500 mdpl dengan gejala sakit kepala, mual, dan lemas.",
    ],
    highlights: ["Base layer moisture-wicking (hindari katun)", "Mid layer fleece", "Outer layer windproof & waterproof", "Minum 2-3 liter/hari"],
  },
  {
    id: 5, title: "Prosedur Darurat Saat Tersesat di Gunung", slug: "prosedur-darurat-tersesat-gunung",
    category: "Darurat", views: 390, created_at: "12 Jun 2026",
    excerpt: "Panduan STOP, isi P3K wajib, dan penanganan keseleo dengan metode RICE.",
    content: [
      "Jangan panik dan jangan berlari saat merasa kehilangan jalur. Tetap di tempat aman, tiup peluit darurat secara berkala, dan hubungi nomor darurat bila ada sinyal.",
    ],
    highlights: ["SAR Nasional: 115", "BMKG: 196", "Polisi: 110", "Metode RICE untuk cedera engkel"],
  },
  {
    id: 6, title: "Navigasi & Orientasi di Gunung", slug: "navigasi-dan-orientasi-gunung",
    category: "Survival", views: 198, created_at: "17 Jun 2026",
    excerpt: "Cara membaca garis kontur peta topografi dan teknik triangulasi sederhana.",
    content: [
      "Garis kontur rapat menandakan medan curam, sedangkan garis renggang menunjukkan medan landai. GPS digital tetap harus didampingi peta offline dan kompas.",
    ],
    highlights: ["Orientasikan peta ke Utara", "Teknik triangulasi 2-3 puncak", "Powerbank kapasitas besar"],
  },
  {
    id: 7, title: "Leave No Trace: Etika Mendaki yang Bertanggung Jawab", slug: "leave-no-trace-etika-mendaki",
    category: "Persiapan", views: 210, created_at: "17 Jun 2026",
    excerpt: "7 prinsip utama menjaga kelestarian alam gunung dengan prinsip Pack in, Pack out.",
    content: [
      "Alam gunung bukan tempat wisata semata, melainkan rumah ribuan makhluk hidup. Bawa turun semua sampah termasuk tisu dan puntung rokok.",
    ],
    highlights: ["Berjalan di jalur resmi", "Bawa pulang 100% sampah", "Tidak memetik edelweiss", "Jaga jarak dengan satwa"],
  },
  {
    id: 8, title: "Manajemen Air & Hidrasi Saat Mendaki", slug: "manajemen-air-dan-hidrasi",
    category: "Kesehatan", views: 175, created_at: "17 Jun 2026",
    excerpt: "Kebutuhan cairan 500ml per jam saat mendaki dan cara aman mengolah air alam.",
    content: [
      "Jangan minum air sumber alam secara langsung tanpa filter atau didihkan minimal 3 menit. Jangan tunggu haus untuk minum!",
    ],
    highlights: ["Standar 500ml/jam", "Waspadai gejala dehidrasi", "Gunakan tablet purifikasi/filter"],
  },
];

export const MOCK_CERTIFICATES = [
  {
    cert_number: "HB-CERT-2026-733EB0",
    full_name: "Muhammad Khairul Ihdhar",
    mountain_name: "Gunung Ciremai",
    altitude: 3078,
    hike_date: "20 Oktober 2026",
    issued_at: "19 Juni 2026",
    is_valid: true,
  },
];

export const MOCK_USER_BOOKINGS = [
  { id: 1, code: "HB2F8444A0", mountain: "Gunung Ciremai", date: "2026-10-20", participants: 4, total: 100000, status: "completed" },
  { id: 2, code: "HB4E2C9785", mountain: "Gunung Salak", date: "2026-11-05", participants: 2, total: 40000, status: "pending" },
  { id: 3, code: "HB38E6008A", mountain: "Gunung Bongkok", date: "2026-11-12", participants: 1, total: 15000, status: "approved" },
];