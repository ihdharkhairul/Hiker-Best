"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { api, toForm } from "@/lib/api";
import { pageInfo, type Paged } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { useConfirm, useToast } from "@/components/ui/Feedback";
import { Card, Empty, Skeleton } from "./ui";
import { Field, Modal, Pager, allErrors, areaCls, btnGhost, btnPrimary, inputCls } from "./form";

export interface FieldDef {
  key: string; label: string; req?: boolean; hint?: string; half?: boolean; step?: string; nullable?: boolean;
  type?: "text" | "number" | "select" | "textarea" | "checkbox" | "file" | "files" | "date" | "email" | "password" | "tel" | "multicheck";
  options?: (string | { v: string; l: string })[];
}
export interface Col<T> { label: string; cell: (r: T) => React.ReactNode }

interface Props<T extends { id: number }> {
  /** Tidak lagi ditampilkan: judul halaman berasal dari banner PanelShell (satu sumber judul). */
  title: string; sub?: string; noun: string;
  path: string; searchable?: boolean; filter?: { param: string; label: string; options: string[] };
  cols: Col<T>[]; fields: FieldDef[]; defaults: Record<string, unknown>;
  update: "post" | "put" | false; canDelete?: boolean; canCreate?: boolean;
  toValues?: (r: T) => Record<string, unknown>;
  /** Bila daftar tidak memuat semua kolom, ambil satu data lengkap saat tombol ubah ditekan. */
  loadOne?: (r: T) => string;
  rows?: (res: unknown) => T[];
  extra?: (r: T, reload: () => void) => React.ReactNode;
}

/** Halaman CRUD admin berbasis konfigurasi: daftar, cari, filter, tambah, ubah, hapus lewat API. */
export default function AdminCrud<T extends { id: number }>(p: Props<T>) {
  const [q, setQ] = useState("");
  const [flt, setFlt] = useState("");
  const [page, setPage] = useState(1);
  const qs = `page=${page}&per_page=15${q ? `&q=${encodeURIComponent(q)}` : ""}${p.filter && flt ? `&${p.filter.param}=${encodeURIComponent(flt)}` : ""}`;
  const { data, error, loading, reload } = useApi<unknown>(`${p.path}${p.path.includes("?") ? "&" : "?"}${qs}`);
  const [form, setForm] = useState<{ id: number | null; v: Record<string, unknown> } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const confirm = useConfirm();
  const toast = useToast();

  const rows = useMemo<T[]>(() => (p.rows ? p.rows(data) : ((Array.isArray(data) ? data : (data as Paged<T> | null)?.data) ?? [])), [data, p]);
  const info = pageInfo(Array.isArray(data) ? null : (data as Paged<T> | null));
  const set = (k: string, v: unknown) => setForm((f) => (f ? { ...f, v: { ...f.v, [k]: v } } : f));

  async function save() {
    if (!form) return;
    setBusy(true); setMsg(null);
    try {
      const hasFile = p.fields.some((f) => (f.type === "file" || f.type === "files") && form.v[f.key]);
      const body: Record<string, unknown> = {};
      for (const f of p.fields) {
        const v = form.v[f.key];
        if (v === undefined || v === null || (v === "" && !f.nullable) || (f.type === "password" && !v)) continue;
        body[f.key] = v;
      }
      const url = form.id ? `${p.path.split("?")[0]}/${form.id}` : p.path.split("?")[0];
      const method = form.id && p.update === "put" && !hasFile ? "PUT" : "POST";
      await api(url, hasFile ? { method, form: toForm(body) } : { method, json: body });
      setForm(null); reload(); toast.success(form.id ? `Perubahan ${p.noun} disimpan.` : `${p.noun} baru ditambahkan.`);
    } catch (e) { setMsg(allErrors(e)); } finally { setBusy(false); }
  }

  async function remove(r: T) {
    if (!(await confirm({ title: `Hapus ${p.noun}?`, message: `Hapus ${p.noun} ini? Tindakan ini tidak dapat dibatalkan.`, danger: true }))) return;
    try { await api(`${p.path.split("?")[0]}/${r.id}`, { method: "DELETE" }); reload(); toast.success(`${p.noun} dihapus.`); } catch (e) { setMsg(allErrors(e)); }
  }

  async function edit(r: T) {
    setMsg(null);
    let row = r as unknown as Record<string, unknown>;
    if (p.loadOne) {
      try { const full = await api<Record<string, unknown>>(p.loadOne(r)); row = ((full as { data?: Record<string, unknown> }).data ?? full) as Record<string, unknown>; } catch (e) { setMsg(allErrors(e)); return; }
    }
    setForm({ id: r.id, v: p.toValues ? p.toValues(row as unknown as T) : row });
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold">Daftar {p.noun} {!loading && !error && <span className="hb-mute hb-num text-sm font-semibold">{info.total || rows.length}</span>}</h2>
            {p.sub && <p className="hb-mute max-w-2xl text-sm">{p.sub}</p>}
          </div>
          {p.canCreate !== false && <button type="button" onClick={() => { setMsg(null); setForm({ id: null, v: { ...p.defaults } }); }} className={btnPrimary}><Plus className="h-4 w-4" aria-hidden /> Tambah {p.noun}</button>}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          {p.searchable && <div className="relative flex-1"><Search className="hb-mute pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={`Cari ${p.noun}...`} className={`${inputCls} pl-9`} aria-label={`Cari ${p.noun}`} /></div>}
          {p.filter && <select value={flt} onChange={(e) => { setFlt(e.target.value); setPage(1); }} className={`${inputCls} sm:w-48`} aria-label={p.filter.label}><option value="">{p.filter.label}: semua</option>{p.filter.options.map((o) => <option key={o}>{o}</option>)}</select>}
        </div>
        {msg && !form && <p role="alert" className="hb-tone-rose hb-chip mt-3 rounded-[var(--hb-r-md)] p-3 text-sm font-semibold">{msg}</p>}
      </Card>

      {loading ? <Skeleton className="h-64" /> : error ? <Card><Empty kind="error" text={error} action={<button type="button" onClick={reload} className={btnGhost}>Coba lagi</button>} /></Card> : (
        <div className="hb-card overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead><tr className="hb-mute border-b border-[var(--hb-line)] text-xs">{p.cols.map((c) => <th key={c.label} className="px-4 py-3 font-bold">{c.label}</th>)}<th className="px-4 py-3 text-right font-bold">Aksi</th></tr></thead>
            <tbody className="divide-y divide-[var(--p-card-b)]">
              {rows.map((r) => (
                <tr key={r.id}>
                  {p.cols.map((c) => <td key={c.label} className="px-4 py-3 align-middle">{c.cell(r)}</td>)}
                  <td className="px-4 py-3"><div className="flex justify-end gap-1.5">
                    {p.extra?.(r, reload)}
                    {p.update && <button type="button" onClick={() => edit(r)} aria-label={`Ubah ${p.noun}`} className="flex h-11 w-11 items-center justify-center rounded-[var(--hb-r-md)] border border-[var(--hb-line)] hover:bg-[var(--hb-surface-2)]"><Pencil className="h-4 w-4" aria-hidden /></button>}
                    {p.canDelete !== false && <button type="button" onClick={() => remove(r)} aria-label={`Hapus ${p.noun}`} className="flex h-11 w-11 items-center justify-center rounded-[var(--hb-r-md)] border border-[var(--hb-line)] text-[var(--hb-danger)] hover:bg-[var(--hb-surface-2)]"><Trash2 className="h-4 w-4" aria-hidden /></button>}
                  </div></td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={p.cols.length + 1} className="px-4 py-6"><Empty text={q || flt ? `Tidak ada ${p.noun} yang cocok dengan pencarian.` : `Belum ada ${p.noun}.`} action={!q && !flt && p.canCreate !== false ? <button type="button" onClick={() => { setMsg(null); setForm({ id: null, v: { ...p.defaults } }); }} className={btnGhost}><Plus className="h-4 w-4" aria-hidden /> Tambah {p.noun}</button> : undefined} /></td></tr>}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={info.page} last={info.last} onPage={setPage} />

      {form && (
        <Modal title={`${form.id ? "Ubah" : "Tambah"} ${p.noun}`} onClose={() => setForm(null)} wide>
          <div className="grid gap-3 sm:grid-cols-2">
            {p.fields.map((f) => {
              const v = form.v[f.key];
              const cls = f.half ? "" : "sm:col-span-2";
              let input: React.ReactNode;
              if (f.type === "textarea") input = <textarea className={areaCls} value={String(v ?? "")} onChange={(e) => set(f.key, e.target.value)} />;
              else if (f.type === "select") input = <select className={inputCls} value={String(v ?? "")} onChange={(e) => set(f.key, e.target.value)}>{f.options?.map((o) => typeof o === "string" ? <option key={o}>{o}</option> : <option key={o.v} value={o.v}>{o.l}</option>)}</select>;
              else if (f.type === "multicheck") {
                const picked = (Array.isArray(v) ? v : []).map(String);
                input = (
                  <div role="group" aria-label={f.label} className="grid max-h-56 gap-1 overflow-y-auto rounded-[var(--hb-r-md)] border border-[var(--hb-line)] p-2 sm:grid-cols-2">
                    {(f.options ?? []).map((o) => { const ov = typeof o === "string" ? o : o.v; const ol = typeof o === "string" ? o : o.l; const on = picked.includes(ov); return (
                      <label key={ov} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm hover:bg-[var(--hb-surface-2)]"><input type="checkbox" className="checkbox checkbox-sm" checked={on} onChange={() => set(f.key, on ? picked.filter((x) => x !== ov) : [...picked, ov])} /><span>{ol}</span></label>
                    ); })}
                  </div>
                );
              }
              else if (f.type === "checkbox") input = <span className="flex h-11 items-center gap-2"><input type="checkbox" className="checkbox" checked={!!v} onChange={(e) => set(f.key, e.target.checked)} /><span className="text-sm">{f.hint ?? "Aktif"}</span></span>;
              else if (f.type === "file" || f.type === "files") input = <input type="file" multiple={f.type === "files"} accept={f.key === "offline_map" ? ".pdf,.jpg,.jpeg,.png,.webp,.gpx,.geojson" : "image/*"} className="file-input file-input-bordered w-full rounded-[var(--hb-r-md)]" onChange={(e) => set(f.key, f.type === "files" ? Array.from(e.target.files ?? []) : e.target.files?.[0])} />;
              else input = <input type={f.type ?? "text"} step={f.step} className={inputCls} value={String(v ?? "")} onChange={(e) => set(f.key, e.target.value)} required={f.req && !form.id} />;
              return <Field key={f.key} label={f.label + (f.req ? " *" : "")} hint={f.type === "checkbox" ? undefined : f.hint} className={cls}>{input}</Field>;
            })}
          </div>
          {msg && <p role="alert" className="hb-tone-rose hb-chip mt-3 rounded-[var(--hb-r-md)] p-3 text-sm font-semibold">{msg}</p>}
          <div className="mt-5 flex gap-2"><button type="button" onClick={() => setForm(null)} className={`${btnGhost} flex-1`}>Batal</button><button type="button" disabled={busy} onClick={save} className={`${btnPrimary} flex-1`}>{busy ? "Menyimpan" : "Simpan"}</button></div>
        </Modal>
      )}
    </div>
  );
}