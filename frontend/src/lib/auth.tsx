"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ApiError, api, tokenStore } from "./api";

export interface AuthUser {
  id: number;
  name: string;
  username: string | null;
  email: string;
  role: "admin" | "user";
  /** Hanya untuk role admin: true = Super Admin, false = Admin Gunung (terbatas pada `mountains`). */
  is_super_admin?: boolean;
  mountains?: { id: number; name: string; slug: string }[];
  phone?: string | null;
  gender?: "L" | "P" | null;
  birth_date?: string | null;
  photo_url?: string | null;
}

export interface RegisterInput {
  name: string; username: string; email: string; password: string;
  password_confirmation: string; gender: "L" | "P"; birth_date: string; phone: string;
}

interface Ctx {
  user: AuthUser | null;
  /** false selama sesi tersimpan masih diverifikasi ke server (hindari flash UI). */
  ready: boolean;
  login: (email: string, password: string, role: "user" | "admin") => Promise<AuthUser>;
  register: (input: RegisterInput) => Promise<AuthUser>;
  logout: () => Promise<void>;
  /** Perbarui data user di memori dan cache setelah profil diubah. */
  updateUser: (u: AuthUser) => void;
}

const AuthContext = createContext<Ctx | null>(null);
const USER_KEY = "hb_user";

function readCachedUser(): AuthUser | null {
  try { return JSON.parse(localStorage.getItem(USER_KEY) ?? "null"); } catch { return null; }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  const persist = useCallback((u: AuthUser | null) => {
    setUser(u);
    try {
      if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
      else localStorage.removeItem(USER_KEY);
    } catch { /* abaikan */ }
  }, []);

  useEffect(() => {
    let alive = true;
    const boot = async () => {
      if (!tokenStore.get()) { if (alive) { setUser(null); setReady(true); } return; }
      const cached = readCachedUser();
      if (cached && alive) setUser(cached);
      try {
        const me = await api<AuthUser>("/auth/me");
        if (alive) persist(me);
      } catch (e) {
        // Gagal terhubung (status 0) bukan berarti sesi habis: pertahankan pengguna dari cache.
        if (alive && !(e instanceof ApiError && e.status === 0)) persist(null);
      } finally {
        if (alive) setReady(true);
      }
    };
    boot();
    const onChange = () => { if (!tokenStore.get()) setUser(null); };
    window.addEventListener("hb-auth-change", onChange);
    return () => { alive = false; window.removeEventListener("hb-auth-change", onChange); };
  }, [persist]);

  const login = useCallback<Ctx["login"]>(async (email, password, role) => {
    const res = await api<{ token: string; user: AuthUser }>("/auth/login", { method: "POST", json: { email, password, role } });
    tokenStore.set(res.token);
    persist(res.user);
    window.dispatchEvent(new Event("hb-auth-change"));
    return res.user;
  }, [persist]);

  const register = useCallback<Ctx["register"]>(async (input) => {
    await api("/auth/register", { method: "POST", json: input });
    return login(input.email, input.password, "user");
  }, [login]);

  const logout = useCallback(async () => {
    try { await api("/auth/logout", { method: "POST" }); } catch { /* token mungkin sudah kedaluwarsa */ }
    tokenStore.clear();
    persist(null);
    window.dispatchEvent(new Event("hb-auth-change"));
  }, [persist]);

  const value = useMemo(() => ({ user, ready, login, register, logout, updateUser: persist }), [user, ready, login, register, logout, persist]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Ctx {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam <AuthProvider>");
  return ctx;
}