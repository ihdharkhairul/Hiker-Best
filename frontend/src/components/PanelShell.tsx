"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Mountain } from "lucide-react";
import { useAuth } from "@/lib/auth";
import AppTopbar from "./AppTopbar";

/** Pembungkus panel: cek sesi + role, lalu tampilkan topbar panel (beda dari navbar landing). */
export default function PanelShell({ role, children }: { role: "admin" | "user"; children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (user.role !== role) router.replace(user.role === "admin" ? "/admin/dashboard" : "/user/dashboard");
  }, [ready, user, role, router, pathname]);

  if (!ready || !user || user.role !== role) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <span className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-emerald-800 text-white"><Mountain className="h-6 w-6" /></span>
          <p className="text-xs font-semibold text-slate-500">Menyiapkan panel</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <AppTopbar role={role} />
      {children}
    </>
  );
}