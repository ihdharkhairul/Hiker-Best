"use client";

import { useState } from "react";
import { ListChecks, Plus, Trash2 } from "lucide-react";
import { Card, Empty, LoadError, Segmented, Skeleton } from "@/components/panel/ui";
import { Field, Modal, allErrors, areaCls, btnGhost, btnPrimary, inputCls } from "@/components/panel/form";
import { useConfirm, useToast } from "@/components/ui/Feedback";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";

type Kind = "tektok" | "camp";
type Checklist = { id: number; title: string; category: Kind; items: { id: number; item: string }[] };
const TYPES = [{ v: "tektok", l: "Tektok (pulang hari)" }, { v: "camp", l: "Berkemah" }] as { v: Kind; l: string }[];

/**
 * Kelola checklist dari API (/admin/checklists). API bekerja per kelompok:
 * tambah kelompok beserta item-itemnya, atau hapus satu kelompok. Pendaki langsung melihat perubahan di halaman checklist mereka.
 */
export default function AdminChecklistPage() {
  const { data, error, loading, reload } = useApi<Checklist[]>("/admin/checklists");
  const confirm = useConfirm();
  const toast = useToast();
  const [type, setType] = useState<Kind>("tektok");
  const [form, setForm] = useState<{ title: string; items: string } | null>(null);
  const [saving, setSaving] = useState(false);

  if (error && !data) return <Card><LoadError what="Checklist" error={error} onRetry={reload} /></Card>;
  if (loading || !data) return <div className="grid grid-cols-1 gap-4 md:grid-cols-2"><Skeleton className="h-48" /><Skeleton className="h-48" /></div>;

  const groups = data.filter((c) => c.category === type);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const items = form.items.split("\n").map((s) => s.trim()).filter(Boolean);
      await api("/admin/checklists", { method: "POST", json: { title: form.title.trim(), category: type, items } });
      toast.success(`Kelompok "${form.title.trim()}" ditambahkan.`);
      setForm(null); reload();
    } catch (err) { toast.error(allErrors(err)); }
    finally { setSaving(false); }
  };

  const remove = async (c: Checklist) => {
    if (!(await confirm({ title: "Hapus kelompok checklist?", message: `Kelompok "${c.title}" beserta ${c.items.length} item akan dihapus dan tidak tampil lagi untuk pendaki.`, confirmLabel: "Hapus", danger: true }))) return;
    try { await api(`/admin/checklists/${c.id}`, { method: "DELETE" }); toast.success("Kelompok checklist dihapus."); reload(); }
    catch (err) { toast.error(allErrors(err)); }
  };

  return (
    <div className="space-y-4">
      <section className="hb-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <Segmented label="Jenis pendakian" options={TYPES} value={type} onChange={setType} />
        <button type="button" onClick={() => setForm({ title: "", items: "" })} className={btnPrimary}><Plus className="h-4 w-4" aria-hidden /> Tambah kelompok</button>
      </section>

      {groups.length === 0 ? (
        <Card><Empty icon={ListChecks} title="Belum ada checklist" text={`Pendaki ${type === "camp" ? "berkemah" : "tektok"} belum punya checklist. Tambahkan kelompok pertama.`} /></Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {groups.map((c) => (
            <section key={c.id} className="hb-card p-5">
              <div className="mb-2 flex items-start justify-between gap-2">
                <h3 className="font-extrabold">{c.title} <span className="hb-mute hb-num text-xs font-semibold">{c.items.length} item</span></h3>
                <button type="button" onClick={() => void remove(c)} aria-label={`Hapus kelompok ${c.title}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--hb-r-md)] text-[var(--hb-danger)] hover:bg-[var(--hb-surface-2)]"><Trash2 className="h-4 w-4" aria-hidden /></button>
              </div>
              {c.items.length === 0 ? <p className="hb-mute text-sm">Belum ada item.</p> : (
                <ul className="divide-y divide-[var(--hb-line)]">{c.items.map((i) => <li key={i.id} className="flex min-h-11 items-center text-sm">{i.item}</li>)}</ul>
              )}
            </section>
          ))}
        </div>
      )}

      {form && (
        <Modal title={`Kelompok checklist ${type === "camp" ? "berkemah" : "tektok"}`} onClose={() => setForm(null)}>
          <form onSubmit={save} className="space-y-4">
            <Field label="Nama kelompok"><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required maxLength={150} placeholder="Contoh: Perlengkapan Wajib" className={inputCls} /></Field>
            <Field label="Item checklist" hint="Satu item per baris."><textarea value={form.items} onChange={(e) => setForm({ ...form, items: e.target.value })} rows={6} placeholder={"Sepatu gunung\nJas hujan\nHeadlamp"} className={areaCls} /></Field>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className={btnGhost}>Batal</button>
              <button type="submit" disabled={saving} className={btnPrimary}>{saving ? "Menyimpan..." : "Simpan"}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
