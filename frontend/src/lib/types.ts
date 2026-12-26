export type Difficulty = "Mudah" | "Sedang" | "Sulit" | "Sangat Sulit";

/** Bentuk gunung dari API (MountainResource). */
export interface Mountain {
  id: number; name: string; slug: string; location: string; city: string;
  latitude: number | null; longitude: number | null; altitude: number; difficulty: Difficulty;
  description: string | null; trails: string[]; est_duration: string | null; ticket_price: number; quota: number;
  status: "open" | "closed" | "maintenance"; views: number; is_featured: boolean;
  bmkg_adm4: string | null; weather_area: string | null; has_offline_map: boolean;
  rating_avg: number; rating_count: number; thumbnail_url: string | null;
  images?: { id: number; url: string; caption: string | null }[];
}

/** Respons berhalaman: Resource::collection memakai meta, paginate() biasa memakai kolom di atas. */
export interface Paged<T> { data: T[]; meta?: { current_page: number; last_page: number; total: number }; current_page?: number; last_page?: number; total?: number }
export const pageInfo = (p?: Paged<unknown> | null) => ({
  page: p?.meta?.current_page ?? p?.current_page ?? 1,
  last: p?.meta?.last_page ?? p?.last_page ?? 1,
  total: p?.meta?.total ?? p?.total ?? p?.data?.length ?? 0,
});

export interface Tip { id: number; title: string; slug: string; category: string; views: number; created_at: string; status?: string; content?: string; thumbnail_url: string | null; author?: { id: number; name: string } | null }

export interface Booking {
  id: number; booking_code: string; hike_date: string; hike_end_date: string | null; participants: number; trail: string | null; hiking_type: "tektok" | "camp";
  total_price: number; status: string; payment_method: string; full_name: string; nik: string; phone: string; email: string | null;
  emergency_name: string; emergency_phone: string; emergency_relation: string | null; experience: string | null; medical_notes: string | null; notes: string | null; admin_notes: string | null;
  approved_at: string | null; created_at: string;
  mountain?: { id: number; name: string; slug: string; altitude: number; difficulty: string; thumbnail_url: string | null };
  user?: { id: number; name: string; email: string; phone: string | null };
  proof?: { id: number; status: string; photo_peak_url: string | null; photo_act_url: string | null; reject_note: string | null; description?: string | null } | null;
  certificate?: { id: number; cert_number: string } | null;
  checklist_ids?: number[];
  /** Anggota rombongan selain ketua (hanya di detail booking). */
  members?: BookingMember[];
}

export interface BookingMember {
  position: number; full_name: string; nik: string; phone: string; email: string | null; age: number | null; gender: string | null;
  address: string | null; blood_type: string | null; emergency_name: string; emergency_phone: string; emergency_relation: string | null;
  experience: string | null; medical_notes: string | null;
}

export interface Certificate { id: number; cert_number: string; hike_date: string; issued_at: string; is_valid: boolean; booking_id: number; user?: { id: number; name: string; email: string }; mountain?: { id: number; name: string; slug: string; altitude: number; location: string; difficulty: string } }

export interface LiveWeather {
  mountain: { id: number; name: string; slug: string; altitude: number };
  source: "bmkg" | "manual" | "none"; stale: boolean; note: string; updated_at: string | null;
  area: { desa?: string | null; kecamatan?: string | null; kota?: string | null } | null;
  current: null | { time: string | null; temperature: number | null; humidity: number; wind_speed: number | string | null; condition: string; rain_mm: number | null; safety: { level: "aman" | "waspada" | "bahaya"; reasons: string[] } };
  forecast?: { date: string; min: number | null; max: number | null; rain_mm: number; condition: string }[];
}