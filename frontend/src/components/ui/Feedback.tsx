"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";

export interface ConfirmOptions { title?: string; message: string; confirmLabel?: string; cancelLabel?: string; danger?: boolean }
type Kind = "success" | "error" | "info";
interface ToastItem { id: number; kind: Kind; text: string }
interface Toasts { success: (t: string) => void; error: (t: string) => void; info: (t: string) => void }
interface Ctx { confirm: (o: ConfirmOptions) => Promise<boolean>; toast: Toasts }

const FeedbackCtx = createContext<Ctx | null>(null);
const ICON = { success: CheckCircle2, error: XCircle, info: Info } as const;
const noop = () => () => {};

/** Pengganti confirm() dan alert() bawaan browser: dialog dan toast kaca cair yang menjadi bagian UI HikerBest. */
export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const client = useSyncExternalStore(noop, () => true, () => false);
  const [dlg, setDlg] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const seq = useRef(0);

  const confirm = useCallback((o: ConfirmOptions) => new Promise<boolean>((resolve) => setDlg({ ...o, resolve })), []);
  const close = useCallback((v: boolean) => { setDlg((d) => { d?.resolve(v); return null; }); }, []);

  const push = useCallback((kind: Kind, text: string) => {
    const id = ++seq.current;
    setToasts((t) => [...t.slice(-2), { id, kind, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "error" ? 6000 : 4000);
  }, []);
  const toast = useMemo<Toasts>(() => ({ success: (t) => push("success", t), error: (t) => push("error", t), info: (t) => push("info", t) }), [push]);

  useEffect(() => {
    if (!dlg) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dlg, close]);

  const value = useMemo(() => ({ confirm, toast }), [confirm, toast]);

  return (
    <FeedbackCtx.Provider value={value}>
      {children}
      {client && createPortal(
        <>
          {dlg && (
            <div className="hb-fb-overlay" onClick={() => close(false)}>
              <div role="alertdialog" aria-modal="true" aria-labelledby="hb-fb-title" aria-describedby="hb-fb-msg" onClick={(e) => e.stopPropagation()} className="hb-fb-dialog">
                <span className={`hb-fb-icon ${dlg.danger ? "is-danger" : ""}`}><AlertTriangle className="h-6 w-6" /></span>
                <h2 id="hb-fb-title" className="mt-3 text-lg font-extrabold">{dlg.title ?? (dlg.danger ? "Konfirmasi penghapusan" : "Konfirmasi")}</h2>
                <p id="hb-fb-msg" className="hb-mute mt-1.5 text-sm leading-relaxed">{dlg.message}</p>
                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  <button type="button" onClick={() => close(false)} className="hb-fb-btn">{dlg.cancelLabel ?? "Batal"}</button>
                  <button type="button" autoFocus onClick={() => close(true)} className={`hb-fb-btn ${dlg.danger ? "is-danger" : "is-primary"}`}>{dlg.confirmLabel ?? (dlg.danger ? "Hapus" : "Ya, lanjutkan")}</button>
                </div>
              </div>
            </div>
          )}
          <div className="hb-fb-toasts" aria-live="polite" aria-atomic="false">
            {toasts.map((t) => { const I = ICON[t.kind]; return (
              <div key={t.id} role={t.kind === "error" ? "alert" : "status"} className={`hb-fb-toast is-${t.kind}`}>
                <I className="h-5 w-5 shrink-0" /><p className="min-w-0 flex-1 text-sm font-semibold">{t.text}</p>
                <button type="button" aria-label="Tutup notifikasi" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full opacity-70 hover:opacity-100"><X className="h-4 w-4" /></button>
              </div>); })}
          </div>
        </>,
        document.body,
      )}
    </FeedbackCtx.Provider>
  );
}

function use(): Ctx {
  const c = useContext(FeedbackCtx);
  if (!c) throw new Error("FeedbackProvider belum terpasang");
  return c;
}
export const useConfirm = () => use().confirm;
export const useToast = () => use().toast;