export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1").replace(/\/$/, "");

const TOKEN_KEY = "hb_token";
const USER_KEY = "hb_user";

export const tokenStore = {
  get(): string | null {
    if (typeof window === "undefined") return null;
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set(token: string) { try { localStorage.setItem(TOKEN_KEY, token); } catch { /* storage penuh/diblokir */ } },
  clear() {
    try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); } catch { /* abaikan */ }
  },
};

export class ApiError extends Error {
  constructor(public status: number, message: string, public errors?: Record<string, string[]>) {
    super(message);
  }
}

type Opts = Omit<RequestInit, "body"> & { json?: unknown; form?: FormData };

/** Sinyal jaringan untuk indikator loading & alert koneksi (components/ui/NetworkStatus). Tidak mengubah hasil api(). */
export type NetSignal = "start" | "end" | "unreachable" | "reachable";
const signal = (type: NetSignal) => { if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent<NetSignal>("hb-net", { detail: type })); };

/** Pembungkus fetch: JSON atau multipart, Bearer token otomatis, error Laravel jadi ApiError. */
export async function api<T>(path: string, opts: Opts = {}): Promise<T> {
  const { json, form, headers: h, ...rest } = opts;
  const headers = new Headers(h);
  headers.set("Accept", "application/json");
  const token = tokenStore.get();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let body: BodyInit | undefined;
  if (form) body = form;
  else if (json !== undefined) { headers.set("Content-Type", "application/json"); body = JSON.stringify(json); }

  let res: Response;
  signal("start");
  try {
    res = await fetch(`${API_URL}${path}`, { ...rest, headers, body });
  } catch {
    signal("end");
    signal("unreachable");
    throw new ApiError(0, "Tidak bisa terhubung ke server. Pastikan backend berjalan.");
  }
  signal("end");
  signal("reachable");

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && token && typeof window !== "undefined") {
      tokenStore.clear();
      window.dispatchEvent(new Event("hb-auth-change"));
    }
    throw new ApiError(res.status, (data as { message?: string }).message ?? "Terjadi kesalahan.", (data as { errors?: Record<string, string[]> }).errors);
  }
  return data as T;
}

/** Pesan error paling relevan untuk ditampilkan ke user. */
export function errMsg(err: unknown): string {
  if (err instanceof ApiError) {
    const first = err.errors ? Object.values(err.errors)[0]?.[0] : undefined;
    return first ?? err.message;
  }
  return "Terjadi kesalahan tak terduga.";
}

/** Objek -> FormData. Array jadi key[], boolean jadi 1/0, null/undefined dilewati. */
export function toForm(obj: Record<string, unknown>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    if (Array.isArray(v)) v.forEach((x) => fd.append(`${k}[]`, x instanceof Blob ? x : String(x)));
    else if (v instanceof Blob) fd.append(k, v);
    else if (typeof v === "boolean") fd.append(k, v ? "1" : "0");
    else fd.append(k, String(v));
  }
  return fd;
}

/** Tanggal hari ini menurut WIB (YYYY-MM-DD). toISOString() memakai UTC sehingga meleset sebelum pukul 07.00 WIB. */
export const todayWib = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

export const rupiah = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export const formatDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-";