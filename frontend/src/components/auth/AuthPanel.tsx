"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Eye, EyeOff, KeyRound, MailCheck, Shield, User, UserPlus, X } from "lucide-react";
import LogoMark from "@/components/brand/LogoMark";
import { useAuth } from "@/lib/auth";
import { api, errMsg } from "@/lib/api";

type Mode = "login" | "register" | "forgot";
interface OpenOpts { next?: string | null; email?: string }
interface Ctx { open: (mode?: Mode, opts?: OpenOpts) => void; close: () => void; isOpen: boolean }

const PanelCtx = createContext<Ctx | null>(null);

/** Buka/tutup panel masuk dan daftar dari mana saja (navbar, tombol ajakan, atau alamat /login dan /registrasi). */
export function useAuthPanel(): Ctx {
  const c = useContext(PanelCtx);
  if (!c) throw new Error("useAuthPanel harus dipakai di dalam <AuthPanelProvider>");
  return c;
}

/** Bentuk panel berubah antar tab: sudut membulat berbeda sehingga siluetnya 'berubah' saat peralihan. */
const SHAPE: Record<Mode, string> = { login: "34px 12px 34px 12px", register: "12px 34px 12px 34px", forgot: "22px 22px 22px 22px" };
const GLOW: Record<Mode, string> = {
  login: "0 0 0 1px rgb(52 211 153 / .25), 0 0 32px rgb(52 211 153 / .28), 0 24px 60px rgb(0 0 0 / .35)",
  register: "0 0 0 1px rgb(250 204 21 / .25), 0 0 32px rgb(250 204 21 / .22), 0 24px 60px rgb(0 0 0 / .35)",
  forgot: "0 0 0 1px rgb(34 211 238 / .25), 0 0 32px rgb(34 211 238 / .22), 0 24px 60px rgb(0 0 0 / .35)",
};
/** Ornamen sudut: pasangan diagonal membesar bergantian (login: kiri-atas dan kanan-bawah, daftar: kanan-atas dan kiri-bawah). */
const CORNERS = [
  { pos: "tl", bigOn: "login", cls: "left-2.5 top-2.5", style: { borderTop: "2px solid", borderLeft: "2px solid", borderTopLeftRadius: 8 } },
  { pos: "tr", bigOn: "register", cls: "right-2.5 top-2.5", style: { borderTop: "2px solid", borderRight: "2px solid", borderTopRightRadius: 8 } },
  { pos: "bl", bigOn: "register", cls: "bottom-2.5 left-2.5", style: { borderBottom: "2px solid", borderLeft: "2px solid", borderBottomLeftRadius: 8 } },
  { pos: "br", bigOn: "login", cls: "bottom-2.5 right-2.5", style: { borderBottom: "2px solid", borderRight: "2px solid", borderBottomRightRadius: 8 } },
] as const;

/** Hanya cincin 1px di tepi panel yang terlihat (isi dipotong lewat mask). */
const RING_MASK: React.CSSProperties = {
  WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
  WebkitMaskComposite: "xor",
  mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
};

const safeNext = (n?: string | null) => (n && n.startsWith("/") && !n.startsWith("//") ? n : null);
const field = "input input-bordered w-full rounded-xl bg-[var(--hb-surface)] text-[var(--hb-ink)]";
const primary = "btn w-full rounded-xl border-none bg-[var(--hb-trail)] text-[var(--hb-on-trail)] hover:opacity-90 disabled:opacity-60";

export function AuthPanelProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ open: boolean; mode: Mode; next: string | null; email: string }>({ open: false, mode: "login", next: null, email: "" });
  const open = useCallback<Ctx["open"]>((mode = "login", o) => setState({ open: true, mode, next: safeNext(o?.next), email: o?.email ?? "" }), []);
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);
  const value = useMemo(() => ({ open, close, isOpen: state.open }), [open, close, state.open]);

  // Semua tautan ke /login, /registrasi, dan /lupa-sandi membuka panel di halaman yang sedang dilihat (tanpa pindah halaman).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== window.location.origin) return;
      const mode = a.pathname === "/login" ? "login" : a.pathname === "/registrasi" ? "register" : a.pathname === "/lupa-sandi" ? "forgot" : null;
      if (!mode) return;
      e.preventDefault();
      const q = new URLSearchParams(a.search);
      open(mode, { next: q.get("next"), email: q.get("email") ?? undefined });
    };
    document.addEventListener("click", onClick, true); // fase tangkap: lebih dulu dari penangan Link milik Next
    return () => document.removeEventListener("click", onClick, true);
  }, [open]);
  return (
    <PanelCtx.Provider value={value}>
      {children}
      <AuthPanel state={state} setMode={(mode) => setState((s) => ({ ...s, mode }))} close={close} />
    </PanelCtx.Provider>
  );
}

/** Panel yang turun dari atas seperti notifikasi: tab Masuk/Daftar dengan peralihan geser, plus lupa kata sandi. */
function AuthPanel({ state, setMode, close }: { state: { open: boolean; mode: Mode; next: string | null; email: string }; setMode: (m: Mode) => void; close: () => void }) {
  const reduce = useReducedMotion();
  const router = useRouter();
  const { user } = useAuth();
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  // Masuk berada di kiri, Daftar di kanan: peralihan menggeser isi sesuai arah tab.
  const [h, setH] = useState(0);
  const roRef = useRef<ResizeObserver | null>(null);
  const measure = useCallback((el: HTMLDivElement | null) => {
    roRef.current?.disconnect();
    if (!el) return;
    const ro = new ResizeObserver(() => setH(el.offsetHeight));
    ro.observe(el);
    roRef.current = ro;
  }, []);
  const dir = state.mode === "login" ? -1 : 1;

  // Sudah masuk: tidak perlu panel, langsung ke dashboard.
  useEffect(() => {
    if (state.open && user) { close(); router.replace(state.next ?? (user.role === "admin" ? "/admin/dashboard" : "/user/dashboard")); }
  }, [state.open, user, state.next, close, router]);

  useEffect(() => {
    if (!state.open) return;
    lastFocus.current = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { close(); return; }
      if (e.key !== "Tab" || !ref.current) return;
      const f = ref.current.querySelectorAll<HTMLElement>("button:not([disabled]),input:not([disabled]),select:not([disabled]),a[href]");
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => ref.current?.querySelector<HTMLElement>("input,select")?.focus(), 350);
    return () => { document.removeEventListener("keydown", onKey); window.clearTimeout(t); lastFocus.current?.focus?.(); };
  }, [state.open, close]);

  const done = (role: "admin" | "user") => { close(); router.replace(state.next ?? (role === "admin" ? "/admin/dashboard" : "/user/dashboard")); };
  const slide = reduce ? { x: 0, opacity: 1 } : { x: 0, opacity: 1, filter: "blur(0px)" };

  return (
    <AnimatePresence>
      {state.open && (
        <>
          <motion.div key="bd" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={close} aria-hidden className="fixed inset-0 z-[400] bg-[rgb(12_24_18/0.45)] backdrop-blur-[2px]" />
          <motion.div key="panel" ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId}
            initial={reduce ? { opacity: 0 } : { y: "-115%", opacity: 0.6, borderRadius: SHAPE[state.mode] }}
            animate={reduce ? { opacity: 1, borderRadius: SHAPE[state.mode] } : { y: 0, opacity: 1, borderRadius: SHAPE[state.mode], boxShadow: GLOW[state.mode] }}
            exit={reduce ? { opacity: 0 } : { y: "-115%", opacity: 0 }}
            transition={reduce ? { duration: 0.15 } : { type: "spring", stiffness: 300, damping: 30, mass: 0.9, borderRadius: { duration: 0.7, ease: [0.65, 0, 0.35, 1] }, boxShadow: { duration: 0.7 } }}
            className="fixed inset-x-3 top-3 z-[410] mx-auto flex max-h-[calc(100dvh-1.5rem)] w-auto max-w-md flex-col overflow-hidden border border-[color-mix(in_srgb,var(--hb-line)_70%,transparent)] bg-[color-mix(in_srgb,var(--hb-surface)_78%,transparent)] text-[var(--hb-ink)] backdrop-blur-xl sm:top-5">
            {/* Cahaya gradien yang berpindah sisi mengikuti tab, dan pita neon di tepi panel */}
            <motion.div aria-hidden className="pointer-events-none absolute -top-24 h-64 w-64 rounded-full blur-3xl"
              animate={reduce ? undefined : { left: state.mode === "register" ? "55%" : "-12%", background: state.mode === "register" ? "radial-gradient(circle, rgb(250 204 21 / .35), transparent 65%)" : "radial-gradient(circle, rgb(52 211 153 / .40), transparent 65%)" }}
              style={reduce ? { left: state.mode === "register" ? "55%" : "-12%", background: "radial-gradient(circle, rgb(52 211 153 / .35), transparent 65%)" } : undefined}
              transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }} />
            <motion.div aria-hidden className="pointer-events-none absolute -bottom-28 h-64 w-64 rounded-full blur-3xl"
              animate={reduce ? undefined : { right: state.mode === "register" ? "55%" : "-12%", background: state.mode === "register" ? "radial-gradient(circle, rgb(34 211 238 / .30), transparent 65%)" : "radial-gradient(circle, rgb(250 204 21 / .22), transparent 65%)" }}
              style={reduce ? { right: "-12%", background: "radial-gradient(circle, rgb(34 211 238 / .22), transparent 65%)" } : undefined}
              transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }} />
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] p-px" style={RING_MASK}>
              <motion.div className="absolute -inset-[60%]" style={{ background: "conic-gradient(from 0deg, transparent 0 55%, rgb(52 211 153 / .9) 72%, rgb(34 211 238 / .9) 82%, transparent 92%)" }}
                animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 7, ease: "linear", repeat: Infinity }} />
            </div>
            {CORNERS.map((c) => {
              const big = state.mode === "register" ? c.bigOn === "register" : c.bigOn === "login";
              const s = state.mode === "forgot" ? 14 : big ? 30 : 12;
              return (
                <motion.span key={c.pos} aria-hidden className={`pointer-events-none absolute ${c.cls}`}
                  animate={{ width: s, height: s, opacity: big ? 1 : 0.45 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 22 }}
                  style={{ ...c.style, borderColor: "rgb(52 211 153 / .95)", filter: "drop-shadow(0 0 6px rgb(52 211 153 / .8))" }} />
              );
            })}

            <div className="relative flex items-center justify-between gap-3 px-6 pt-5">
              <div className="flex items-center gap-2.5"><LogoMark className="h-10 w-10" /><span className="text-lg font-extrabold tracking-tight">Hiker<span className="text-[var(--hb-forest)]">Best</span></span></div>
              <button type="button" onClick={close} aria-label="Tutup" className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--hb-surface-2)] hover:opacity-80"><X className="h-5 w-5" aria-hidden /></button>
            </div>

            {state.mode !== "forgot" && (
              <div role="tablist" aria-label="Masuk atau daftar" className="relative mx-6 mt-3 grid grid-cols-2 rounded-2xl bg-[color-mix(in_srgb,var(--hb-surface-2)_80%,transparent)] p-1">
                {(["login", "register"] as const).map((m) => (
                  <button key={m} type="button" role="tab" aria-selected={state.mode === m} onClick={() => setMode(m)} className="relative isolate flex min-h-11 items-center justify-center text-sm font-bold">
                    {state.mode === m && <motion.span layoutId="hb-auth-tab" className="absolute inset-0 -z-10 rounded-xl bg-[var(--hb-surface)] shadow-[0_0_14px_rgb(52_211_153/.35)]" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }} />}
                    {m === "login" ? "Masuk" : "Daftar"}
                  </button>
                ))}
              </div>
            )}

            <div className="relative min-h-0 overflow-y-auto">
              <motion.div animate={{ height: h || "auto" }} initial={false} transition={reduce ? { duration: 0 } : { duration: 0.55, ease: [0.65, 0, 0.35, 1] }} className="overflow-hidden">
                <div ref={measure} className="px-6 pb-6 pt-4">
                  <AnimatePresence mode="wait" initial={false} custom={dir}>
                    <motion.div key={state.mode} custom={dir}
                      initial={reduce ? false : { x: dir * 24, opacity: 0, filter: "blur(6px)" }} animate={slide} exit={reduce ? { opacity: 0 } : { x: dir * -24, opacity: 0, filter: "blur(6px)" }} transition={{ duration: 0.26, ease: "easeInOut" }}>
                      {state.mode === "login" && <LoginForm titleId={titleId} onDone={done} onForgot={(email) => { setMode("forgot"); void email; }} onSwitch={() => setMode("register")} />}
                      {state.mode === "register" && <RegisterForm titleId={titleId} onDone={() => done("user")} onSwitch={() => setMode("login")} />}
                      {state.mode === "forgot" && <ForgotForm titleId={titleId} initialEmail={state.email} onBack={() => setMode("login")} />}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function Heading({ id, title, sub }: { id: string; title: string; sub: string }) {
  return <div className="mb-4"><h2 id={id} className="text-xl font-black">{title}</h2><p className="hb-mute mt-0.5 text-xs">{sub}</p></div>;
}

/** Kolom isian dengan keterangan (nama kolom) di atasnya. */
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1 block text-xs font-semibold">{label}</span>{children}</label>;
}

function Err({ text }: { text: string }) {
  return text ? <p role="alert" className="rounded-xl bg-[color-mix(in_srgb,var(--hb-danger)_12%,transparent)] px-3 py-2 text-xs font-semibold text-[var(--hb-danger)]">{text}</p> : null;
}

function LoginForm({ titleId, onDone, onForgot, onSwitch }: { titleId: string; onDone: (role: "admin" | "user") => void; onForgot: (email: string) => void; onSwitch: () => void }) {
  const { login } = useAuth();
  const reduce = useReducedMotion();
  const [role, setRole] = useState<"user" | "admin">("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    try { const u = await login(email.trim(), password, role); onDone(u.role); }
    catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-3.5">
      <Heading id={titleId} title="Masuk ke HikerBest" sub="Lanjutkan perjalananmu bersama kami" />
      <div role="group" aria-label="Masuk sebagai" className="relative grid grid-cols-2 gap-1 rounded-2xl bg-[var(--hb-surface-2)] p-1">
        {([["user", "Pendaki", User], ["admin", "Admin", Shield]] as const).map(([r, label, I]) => (
          <button key={r} type="button" aria-pressed={role === r} onClick={() => setRole(r)} className={`relative isolate flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-bold transition-colors duration-300 ${role === r ? "" : "hb-mute"}`}>
            {role === r && <motion.span layoutId="hb-auth-role" className="absolute inset-0 -z-10 rounded-xl bg-[var(--hb-surface)] shadow" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }} />}
            <I className="h-4 w-4" aria-hidden /> {label}
          </button>
        ))}
      </div>
      <label className="block"><span className="mb-1 block text-sm font-semibold">Email</span>
        <input type="email" autoComplete="email" placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className={field} required /></label>
      <div>
        <div className="mb-1 flex items-center justify-between gap-2"><label htmlFor="ap-pass" className="text-sm font-semibold">Kata sandi</label>
          <button type="button" onClick={() => onForgot(email)} className="flex min-h-11 items-center text-xs font-bold text-[var(--hb-forest)] hover:underline">Lupa kata sandi?</button></div>
        <div className="relative">
          <input id="ap-pass" type={show ? "text" : "password"} autoComplete="current-password" placeholder="Masukkan kata sandi" value={password} onChange={(e) => setPassword(e.target.value)} className={`${field} pr-12`} required />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg hb-mute">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
        </div>
      </div>
      <Err text={error} />
      <button type="submit" disabled={busy} className={primary}>{busy ? "Memproses..." : "Masuk Sekarang"}</button>
      <p className="text-center text-sm">Belum punya akun? <button type="button" onClick={onSwitch} className="min-h-11 font-bold text-[var(--hb-forest)] hover:underline">Daftar sekarang</button></p>
    </form>
  );
}

function RegisterForm({ titleId, onDone, onSwitch }: { titleId: string; onDone: () => void; onSwitch: () => void }) {
  const { register } = useAuth();
  const [f, setF] = useState({ name: "", username: "", email: "", password: "", password_confirmation: "", gender: "L" as "L" | "P", birth_date: "", phone: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (f.password !== f.password_confirmation) return setError("Konfirmasi kata sandi tidak cocok.");
    setBusy(true);
    try { await register({ ...f, username: f.username.trim().toLowerCase(), email: f.email.trim().toLowerCase() }); onDone(); }
    catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <Heading id={titleId} title="Daftar ke HikerBest" sub="Mulai petualangan mendakinya bersama kami" />
      <Field label="Nama lengkap"><input type="text" placeholder="Nama sesuai KTP" required autoComplete="name" className={field} value={f.name} onChange={set("name")} /></Field>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Username"><input type="text" placeholder="Huruf/angka, min. 4" required autoComplete="username" className={field} value={f.username} onChange={set("username")} /></Field>
        <Field label="Email"><input type="email" placeholder="nama@email.com" required autoComplete="email" className={field} value={f.email} onChange={set("email")} /></Field>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Kata sandi"><input type="password" placeholder="Min. 8 karakter" required minLength={8} autoComplete="new-password" className={field} value={f.password} onChange={set("password")} /></Field>
        <Field label="Ulangi kata sandi"><input type="password" placeholder="Ketik ulang kata sandi" required autoComplete="new-password" className={field} value={f.password_confirmation} onChange={set("password_confirmation")} /></Field>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Jenis kelamin"><select className="select select-bordered w-full rounded-xl bg-[var(--hb-surface)] text-[var(--hb-ink)]" value={f.gender} onChange={set("gender")}><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></Field>
        <Field label="Tanggal lahir"><input type="date" required className={field} value={f.birth_date} onChange={set("birth_date")} /></Field>
      </div>
      <Field label="Nomor HP / WhatsApp"><input type="tel" placeholder="08xxxxxxxxxx" required autoComplete="tel" className={field} value={f.phone} onChange={set("phone")} /></Field>
      <Err text={error} />
      <button type="submit" disabled={busy} className={primary}><UserPlus className="h-4 w-4" aria-hidden /> {busy ? "Membuat akun..." : "Buat Akun Sekarang"}</button>
      <p className="text-center text-sm">Sudah punya akun? <button type="button" onClick={onSwitch} className="min-h-11 font-bold text-[var(--hb-forest)] hover:underline">Masuk</button></p>
    </form>
  );
}

/** Lupa kata sandi: minta link reset ke email (POST /auth/forgot-password). Halaman reset dari email tetap halaman sendiri. */
function ForgotForm({ titleId, initialEmail, onBack }: { titleId: string; initialEmail: string; onBack: () => void }) {
  const [email, setEmail] = useState(initialEmail);
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    try { const r = await api<{ message: string }>("/auth/forgot-password", { method: "POST", json: { email: email.trim() } }); setSent(r.message); }
    catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  }

  return (
    <div className="space-y-3.5">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--hb-r-md)] bg-[var(--hb-surface-2)] text-[var(--hb-forest)]">{sent ? <MailCheck className="h-5 w-5" aria-hidden /> : <KeyRound className="h-5 w-5" aria-hidden />}</span>
        <div><h2 id={titleId} className="text-xl font-black">{sent ? "Periksa email Anda" : "Lupa kata sandi"}</h2><p className="hb-mute text-xs">{sent ?? "Masukkan email akun Anda. Kami kirim link untuk membuat kata sandi baru."}</p></div>
      </div>
      {sent ? (
        <div className="space-y-3">
          <p className="rounded-xl bg-[color-mix(in_srgb,var(--hb-ok)_14%,transparent)] px-3 py-2 text-sm">Link berlaku 60 menit. Tidak menerima email? Tunggu 1 menit lalu kirim ulang.</p>
          <button type="button" onClick={() => setSent(null)} className="btn w-full rounded-xl border border-[var(--hb-line)] bg-transparent">Kirim ulang</button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3.5">
          <label className="block"><span className="mb-1 block text-sm font-semibold">Email</span>
            <input type="email" autoComplete="email" placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className={field} required /></label>
          <Err text={error} />
          <button type="submit" disabled={busy} className={primary}>{busy ? "Mengirim..." : "Kirim link reset"}</button>
        </form>
      )}
      <button type="button" onClick={onBack} className="flex min-h-11 w-full items-center justify-center gap-1.5 text-sm font-bold text-[var(--hb-forest)] hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden /> Kembali ke masuk</button>
    </div>
  );
}

/** Dipakai halaman /login, /registrasi, dan /lupa-sandi: tidak ada halaman sendiri, hanya membuka panel di atas beranda. */
export function OpenAuthPanel({ mode, next, email }: { mode: Mode; next?: string | null; email?: string }) {
  const router = useRouter();
  const { open } = useAuthPanel();
  useEffect(() => { router.replace("/"); open(mode, { next, email }); }, [router, open, mode, next, email]);
  return null;
}
