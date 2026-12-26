"use client";

import { useMemo, useState } from "react";
import { ListChecks } from "lucide-react";
import { Card, Empty, LoadError, Segmented, Skeleton } from "@/components/panel/ui";
import { useToast } from "@/components/ui/Feedback";
import { api, errMsg } from "@/lib/api";
import { useApi } from "@/lib/useApi";

type Item = { id: number; item: string; is_required: boolean; checklist_title: string; category: "tektok" | "camp" };
type Data = { grouped: Partial<Record<"tektok" | "camp", Item[]>>; progress: Record<string, boolean> };

const TYPES = [{ v: "tektok", l: "Tektok (pulang hari)" }, { v: "camp", l: "Berkemah" }] as { v: "tektok" | "camp"; l: string }[];

/**
 * Checklist persiapan dari API (/my-checklist). Setiap centang langsung disimpan (/my-checklist/toggle),
 * jadi progres tetap ada saat pindah jenis pendakian atau membuka ulang halaman.
 */
export default function UserChecklistPage() {
  const { data, error, loading, reload } = useApi<Data>("/my-checklist");
  const toast = useToast();
  const [type, setType] = useState<"tektok" | "camp">("tektok");
  const [local, setLocal] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<number | null>(null);

  const checked = (id: number) => local[id] ?? data?.progress?.[id] ?? false;
  const items = useMemo(() => data?.grouped?.[type] ?? [], [data, type]);
  const groups = useMemo(() => {
    const m = new Map<string, Item[]>();
    items.forEach((i) => m.set(i.checklist_title, [...(m.get(i.checklist_title) ?? []), i]));
    return [...m.entries()];
  }, [items]);

  if (error && !data) return <Card><LoadError what="Checklist" error={error} onRetry={reload} /></Card>;
  if (loading || !data) return <div className="space-y-4"><Skeleton className="h-28" /><div className="grid grid-cols-1 gap-4 md:grid-cols-2"><Skeleton className="h-56" /><Skeleton className="h-56" /></div></div>;

  const done = items.filter((i) => checked(i.id)).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;

  const toggle = async (i: Item) => {
    const next = !checked(i.id);
    setLocal((p) => ({ ...p, [i.id]: next }));
    setBusy(i.id);
    try { await api("/my-checklist/toggle", { method: "POST", json: { item_id: i.id, checked: next } }); }
    catch (e) { setLocal((p) => ({ ...p, [i.id]: !next })); toast.error(`Centang belum tersimpan. ${errMsg(e)}`); }
    finally { setBusy(null); }
  };

  return (
    <div className="space-y-4">
      <section className="hb-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-[12rem] flex-1">
          <p className="hb-mute text-sm font-semibold">Kesiapanmu</p>
          <p className="flex items-baseline gap-2"><span className="hb-num text-3xl font-bold">{pct}%</span><span className="hb-mute text-sm"><span className="hb-num">{done}</span> dari <span className="hb-num">{items.length}</span> item</span></p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--hb-surface-2)]" role="progressbar" aria-label="Progres checklist" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-[var(--hb-forest)] transition-[width] duration-300" style={{ width: `${pct}%` }} />
          </div>
          <p className="hb-mute mt-2 text-xs">Centang tersimpan otomatis.</p>
        </div>
        <Segmented label="Jenis pendakian" options={TYPES} value={type} onChange={setType} />
      </section>
      {groups.length === 0 ? <Card><Empty icon={ListChecks} text="Checklist untuk jenis pendakian ini belum disiapkan admin." /></Card> : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {groups.map(([title, list]) => (
            <fieldset key={title} className="hb-card space-y-1 p-5">
              <legend className="mb-2 font-extrabold">{title}</legend>
              {list.map((i) => (
                <label key={i.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--hb-r-md)] px-2 text-sm hover:bg-[var(--hb-surface-2)]">
                  <input type="checkbox" className="checkbox checkbox-sm" checked={checked(i.id)} disabled={busy === i.id} onChange={() => void toggle(i)} />
                  <span className={checked(i.id) ? "hb-mute line-through" : ""}>{i.item}</span>{i.is_required && <span className="hb-tone-amber hb-chip ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold">Wajib</span>}
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      )}
    </div>
  );
}
