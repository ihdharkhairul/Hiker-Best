"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import { ArrowRight, LocateFixed, Mountain, Navigation, Star, X } from "lucide-react";
import { distanceKm, formatKm, useMountains, type MountainLite } from "@/lib/geo";
import { MOCK_MOUNTAINS } from "@/lib/mockData";

type MapLibreMap = maplibregl.Map;
type Marker = maplibregl.Marker;
type Theme = "light" | "dark" | "fullcolor";
type BaseId = "jelajah" | "topo" | "satelit" | "gelap";

const raster = (tiles: string[], attribution: string, maxzoom: number) =>
  ({ version: 8, sources: { r: { type: "raster", tiles, tileSize: 256, attribution, maxzoom } }, layers: [{ id: "r", type: "raster", source: "r" }] }) as maplibregl.StyleSpecification;

/**
 * Peta dasar berwarna dan gratis tanpa API key:
 * - Jelajah: OpenFreeMap Liberty (vektor, jalan, hutan, sungai, bangunan berwarna)
 * - Topografi: OpenTopoMap (garis kontur dan jalur, paling cocok untuk pendaki)
 * - Satelit: Esri World Imagery
 */
const BASES: Record<BaseId, { label: string; style: string | maplibregl.StyleSpecification }> = {
  jelajah: { label: "Jelajah", style: "https://tiles.openfreemap.org/styles/liberty" },
  topo: { label: "Topografi", style: raster(["https://a.tile.opentopomap.org/{z}/{x}/{y}.png", "https://b.tile.opentopomap.org/{z}/{x}/{y}.png", "https://c.tile.opentopomap.org/{z}/{x}/{y}.png"], "Data OpenStreetMap, SRTM | Tampilan OpenTopoMap (CC-BY-SA)", 17) },
  satelit: { label: "Satelit", style: raster(["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"], "Esri, Maxar, Earthstar Geographics", 18) },
  gelap: { label: "Gelap", style: "https://tiles.openfreemap.org/styles/dark" },
};
const DIFF_COLOR: Record<string, [string, string]> = {
  Mudah: ["#10b981", "#059669"], Sedang: ["#f59e0b", "#d97706"], Sulit: ["#f43f5e", "#e11d48"], "Sangat Sulit": ["#8b5cf6", "#7c3aed"],
};
const defaultBase = (th: Theme): BaseId => (th === "dark" ? "gelap" : "jelajah");
const LINE_SRC = "hb-line";
/** Foto lokal bawaan sebagai cadangan bila foto unggahan admin belum ada di storage. */
const PHOTO = new Map(MOCK_MOUNTAINS.filter((m) => m.thumbnail_url).map((m) => [m.slug, m.thumbnail_url]));

const readTheme = (): Theme => {
  const v = document.documentElement.getAttribute("data-hb-theme");
  return v === "dark" || v === "fullcolor" ? v : "light";
};

/** Penanda berupa foto gunung bulat (stiker) dengan cincin warna tingkat kesulitan dan ekor penunjuk. Bila foto gagal dimuat, dipakai foto lokal lalu ikon gunung. */
function pinElement(photo: string | null, fallback: string | null | undefined, difficulty = ""): HTMLDivElement {
  const [c1, c2] = DIFF_COLOR[difficulty] ?? ["#059669", "#0d9488"];
  const el = document.createElement("div");
  el.className = "hb-pin";
  el.dataset.active = "0";
  el.style.width = "56px"; el.style.height = "66px"; // jangan menimpa position: absolute milik maplibre
  const tail = document.createElement("div");
  tail.style.cssText = `position:absolute;left:50%;bottom:6px;width:14px;height:14px;transform:translateX(-50%) rotate(45deg);background:${c2};border-radius:3px;box-shadow:0 6px 10px rgba(4,47,38,.35)`;
  const ring = document.createElement("div");
  ring.style.cssText = `position:absolute;left:0;top:0;width:56px;height:56px;border-radius:50%;padding:3px;box-sizing:border-box;background:linear-gradient(135deg,${c1},${c2});box-shadow:0 8px 18px rgba(4,47,38,.45);display:flex;align-items:center;justify-content:center`;
  const holder = document.createElement("div");
  holder.style.cssText = "width:100%;height:100%;border-radius:50%;border:2.5px solid #fff;overflow:hidden;background:#e2e8f0;display:flex;align-items:center;justify-content:center";
  const icon = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`;
  const src = photo ?? fallback ?? null;
  if (src) {
    const img = document.createElement("img");
    img.alt = "";
    img.draggable = false;
    img.decoding = "async";
    img.style.cssText = "width:100%;height:100%;object-fit:cover;display:block";
    let tried = false;
    img.onerror = () => {
      if (!tried && fallback && img.src !== new URL(fallback, window.location.href).href) { tried = true; img.src = fallback; }
      else { img.remove(); holder.innerHTML = icon; }
    };
    img.src = src;
    holder.appendChild(img);
  } else holder.innerHTML = icon;
  ring.appendChild(holder);
  el.append(tail, ring);
  return el;
}

function popupNode(m: MountainLite): HTMLElement {
  const box = document.createElement("div");
  box.style.cssText = "padding:12px 14px;min-width:190px;font-family:inherit;color:#0f172a";
  const title = document.createElement("div");
  title.style.cssText = "font-weight:800;font-size:14px;line-height:1.2";
  title.textContent = m.name;
  const alt = document.createElement("div");
  alt.style.cssText = "margin-top:4px;font-size:12px;color:#475569;font-weight:600";
  alt.textContent = `${m.altitude.toLocaleString("id-ID")} mdpl, ${m.city}`;
  const rate = document.createElement("div");
  rate.style.cssText = "margin-top:6px;display:flex;align-items:center;gap:5px;font-size:12px;font-weight:700;color:#b45309";
  rate.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" stroke-width="1.5" stroke-linejoin="round"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.8 21.1 7 14.2 2 9.3l6.9-1z"/></svg>`;
  const txt = document.createElement("span");
  txt.textContent = m.rating_count > 0 ? `${m.rating_avg.toFixed(1)} (${m.rating_count} ulasan)` : "Belum ada ulasan";
  rate.appendChild(txt);
  box.append(title, alt, rate);
  return box;
}

/** Foto kecil gunung untuk daftar: unggahan admin, lalu foto lokal, lalu ikon gunung bila keduanya gagal dimuat. */
function MountainThumb({ m }: { m: MountainLite }) {
  const [step, setStep] = useState(0);
  const srcs = [m.thumbnail_url, PHOTO.get(m.slug)].filter((u, i, a): u is string => !!u && a.indexOf(u) === i);
  const src = srcs[step];
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-800 text-white ring-2 ring-white/70">
      {src
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={src} alt="" draggable={false} decoding="async" loading="lazy" onError={() => setStep((n) => n + 1)} className="h-full w-full object-cover" />
        : <Mountain className="h-5 w-5" aria-hidden />}
    </span>
  );
}

export default function MountainMap({ detailBase = "/destinasi" }: { detailBase?: string }) {
  const { mountains } = useMountains();
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibreMap | null>(null);
  const markers = useRef<Map<number, { marker: Marker; el: HTMLElement }>>(new Map());
  const userMarker = useRef<Marker | null>(null);
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [base, setBase] = useState<BaseId | null>(null);
  const [themeTick, setThemeTick] = useState(0);
  const applied = useRef<string>("");
  const [me, setMe] = useState<[number, number] | null>(null);
  const [geoState, setGeoState] = useState<"idle" | "loading" | "denied" | "unsupported">("idle");

  const located = useMemo(() => mountains.filter((m) => m.latitude != null && m.longitude != null), [mountains]);
  const selected = located.find((m) => m.id === selectedId) ?? null;
  const dist = useCallback((m: MountainLite) => (me ? distanceKm(me, [m.latitude as number, m.longitude as number]) : null), [me]);
  const nearest = useMemo(() => (me ? [...located].sort((a, b) => dist(a)! - dist(b)!).slice(0, 4) : []), [located, me, dist]);

  // Inisialisasi peta sekali
  useEffect(() => {
    if (!host.current || map.current) return;
    const theme = readTheme();
    const m = new maplibregl.Map({
      container: host.current,
      style: BASES[defaultBase(theme)].style,
      center: [107.6, -7.0],
      zoom: 7.4,
      attributionControl: { compact: true },
      cooperativeGestures: true,
      locale: {
        "CooperativeGesturesHandler.WindowsHelpText": "Tahan Ctrl dan scroll untuk memperbesar peta",
        "CooperativeGesturesHandler.MacHelpText": "Tahan Cmd dan scroll untuk memperbesar peta",
        "CooperativeGesturesHandler.MobileHelpText": "Gunakan dua jari untuk menggeser peta",
      },
    });
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    m.on("load", () => { setReady(true); setSlow(false); });
    const early = window.setTimeout(() => setReady(true), 1200);
    const late = window.setTimeout(() => { if (!m.loaded()) setSlow(true); }, 9000);
    map.current = m;
    applied.current = defaultBase(theme);

    const onTheme = () => setThemeTick((n) => n + 1);
    window.addEventListener("hb-theme-change", onTheme);
    const mk = markers.current;
    return () => {
      window.removeEventListener("hb-theme-change", onTheme);
      window.clearTimeout(early);
      window.clearTimeout(late);
      mk.forEach(({ marker }) => marker.remove());
      mk.clear();
      userMarker.current?.remove();
      m.remove();
      map.current = null;
    };
  }, []);

  // Ganti peta dasar: pilihan pengguna, atau otomatis mengikuti tema bila belum memilih
  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    const want = base ?? defaultBase(readTheme());
    if (applied.current === want) return;
    applied.current = want;
    m.setStyle(BASES[want].style);
  }, [base, themeTick, ready]);

  // Titik gunung
  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    markers.current.forEach(({ marker }) => marker.remove());
    markers.current.clear();

    const bounds = new maplibregl.LngLatBounds();
    located.forEach((mt) => {
      const el = pinElement(mt.thumbnail_url, PHOTO.get(mt.slug), mt.difficulty);
      const popup = new maplibregl.Popup({ closeButton: false, offset: 34, className: "hb-popup" }).setDOMContent(popupNode(mt));
      const marker = new maplibregl.Marker({ element: el, anchor: "bottom" }).setLngLat([mt.longitude as number, mt.latitude as number]).setPopup(popup).addTo(m);
      el.addEventListener("mouseenter", () => { if (!popup.isOpen()) marker.togglePopup(); });
      el.addEventListener("mouseleave", () => { if (popup.isOpen()) marker.togglePopup(); });
      el.addEventListener("click", (e) => { e.stopPropagation(); setSelectedId(mt.id); });
      markers.current.set(mt.id, { marker, el });
      bounds.extend([mt.longitude as number, mt.latitude as number]);
    });
    if (!bounds.isEmpty()) m.fitBounds(bounds, { padding: { top: 56, bottom: 56, left: 40, right: 40 }, maxZoom: 9, duration: 0 });
  }, [located, ready]);

  // Penanda aktif + terbang ke gunung terpilih
  useEffect(() => {
    markers.current.forEach(({ el }, id) => { el.dataset.active = id === selectedId ? "1" : "0"; });
    if (selected && map.current) map.current.flyTo({ center: [selected.longitude as number, selected.latitude as number], zoom: Math.max(map.current.getZoom(), 9.5), speed: 0.9, essential: true });
  }, [selectedId, selected]);

  // Garis putus-putus lokasi saya ke gunung terpilih (dipasang ulang setiap style berganti)
  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    const draw = () => {
      if (!m.isStyleLoaded()) return;
      if (m.getLayer(LINE_SRC)) m.removeLayer(LINE_SRC);
      if (m.getSource(LINE_SRC)) m.removeSource(LINE_SRC);
      if (!me || !selected) return;
      m.addSource(LINE_SRC, { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [[me[1], me[0]], [selected.longitude as number, selected.latitude as number]] } } });
      m.addLayer({ id: LINE_SRC, type: "line", source: LINE_SRC, paint: { "line-color": "#059669", "line-width": 3, "line-dasharray": [2, 2] } });
    };
    draw();
    m.on("style.load", draw);
    return () => { m.off("style.load", draw); };
  }, [me, selected, ready]);

  function locate() {
    if (!("geolocation" in navigator)) { setGeoState("unsupported"); return; }
    setGeoState("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setMe(c);
        setGeoState("idle");
        const m = map.current;
        if (!m) return;
        userMarker.current?.remove();
        const dot = document.createElement("div");
        dot.style.cssText = "width:18px;height:18px;border-radius:50%;background:#2563eb;border:3px solid #fff;box-shadow:0 0 0 6px rgba(37,99,235,.25)";
        userMarker.current = new maplibregl.Marker({ element: dot }).setLngLat([c[1], c[0]]).addTo(m);
      },
      () => setGeoState("denied"),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <div className="relative overflow-hidden rounded-[28px] border border-white/70 shadow-xl shadow-emerald-900/10">
        <div ref={host} className="h-[420px] w-full sm:h-[520px]" role="region" aria-label="Peta gunung HikerBest" />
        {!ready && <div className="absolute inset-0 flex items-center justify-center bg-emerald-950/5"><span className="h-10 w-10 animate-pulse rounded-2xl bg-emerald-800" /></div>}
        {slow && <p role="status" className="absolute inset-x-3 top-16 z-10 rounded-2xl bg-amber-500/90 px-4 py-2.5 text-xs font-semibold text-white">Peta dasar belum termuat. Cek koneksi internet atau coba matikan pemblokir iklan untuk situs ini. Titik gunung tetap bisa dipilih dari daftar.</p>}
        <div role="group" aria-label="Jenis peta" className="hb-liquid absolute bottom-3 left-3 z-10 flex gap-0.5 rounded-full p-1 text-[11px] font-bold shadow-lg">
          {(Object.keys(BASES) as BaseId[]).map((id) => {
            const on = (base ?? defaultBase(readTheme())) === id;
            return <button key={id} type="button" aria-pressed={on} onClick={() => setBase(id)} className={`rounded-full px-3 py-1.5 transition ${on ? "bg-emerald-700 text-white shadow" : "text-slate-700 hover:bg-white/60"}`}>{BASES[id].label}</button>;
          })}
        </div>
        <button type="button" onClick={locate} disabled={geoState === "loading"} className="hb-liquid absolute left-3 top-3 z-10 flex h-11 items-center gap-2 rounded-full px-4 text-xs font-bold text-emerald-900 shadow-lg disabled:opacity-60">
          <LocateFixed className={`h-4 w-4 ${geoState === "loading" ? "animate-spin" : ""}`} /> {me ? "Perbarui lokasi" : "Lokasi saya"}
        </button>
        {geoState !== "idle" && geoState !== "loading" && (
          <p className="absolute inset-x-3 bottom-3 z-10 rounded-2xl bg-slate-900/80 px-4 py-2.5 text-xs font-medium text-white backdrop-blur">
            {geoState === "denied" ? "Izin lokasi ditolak. Aktifkan izin lokasi di browser untuk melihat jarak ke gunung." : "Browser ini tidak mendukung lokasi."}
          </p>
        )}
      </div>

      <aside className="hb-liquid rounded-[28px] p-4 sm:p-5">
        {selected ? (
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Gunung terpilih</p>
                <h3 className="hb-ink-strong mt-1 text-xl font-black leading-tight">{selected.name}</h3>
              </div>
              <button type="button" onClick={() => setSelectedId(null)} aria-label="Tutup" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/5"><X className="h-4 w-4" /></button>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
              {[
                ["Ketinggian", `${selected.altitude.toLocaleString("id-ID")} mdpl`],
                ["Tingkat", selected.difficulty],
                ["Lokasi", selected.city],
                ["Jarak dari kamu", me ? formatKm(dist(selected)!) : "Aktifkan lokasi"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-white/50 p-3"><dt className="font-semibold text-slate-500">{k}</dt><dd className="hb-ink-strong mt-0.5 font-extrabold">{v}</dd></div>
              ))}
            </dl>
            <p className="mt-3 flex items-center gap-1.5 text-sm font-bold text-amber-600">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {selected.rating_count > 0 ? `${selected.rating_avg.toFixed(1)} dari ${selected.rating_count} ulasan pendaki` : "Belum ada ulasan"}
            </p>
            {me && <p className="mt-1 text-[11px] text-slate-500">Jarak garis lurus, bukan jarak tempuh jalan.</p>}
            <Link href={`${detailBase}/${selected.slug}`} className="btn mt-4 h-11 w-full rounded-full border-none bg-emerald-800 text-white hover:bg-emerald-700">Lihat detail <ArrowRight className="h-4 w-4" /></Link>
          </div>
        ) : (
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">{me ? "Terdekat dari lokasimu" : "Pilih gunung"}</p>
            <h3 className="hb-ink-strong mt-1 text-lg font-black leading-tight">{me ? "Gunung terdekat" : `${located.length} gunung di peta`}</h3>
            <ul className="mt-3 grid gap-2">
              {(me ? nearest : located.slice(0, 5)).map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => setSelectedId(m.id)} className="flex w-full items-center gap-3 rounded-2xl bg-white/50 p-2.5 text-left transition hover:bg-white/80 active:scale-[0.99]">
                    <MountainThumb m={m} />
                    <span className="min-w-0 flex-1">
                      <span className="hb-ink-strong block truncate text-sm font-extrabold">{m.name}</span>
                      <span className="block text-[11px] font-medium text-slate-500">{m.altitude.toLocaleString("id-ID")} mdpl</span>
                    </span>
                    {me ? <span className="flex items-center gap-1 text-xs font-extrabold text-emerald-800"><Navigation className="h-3.5 w-3.5" />{formatKm(dist(m)!)}</span> : <ArrowRight className="h-4 w-4 text-slate-400" />}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}