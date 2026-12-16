"use client";

/**
 * Sidebar kini dipasang sekali oleh PanelShell (app/user/layout.tsx dan app/admin/layout.tsx).
 * Komponen ini dipertahankan sebagai pembungkus kosong supaya halaman lama yang masih memakainya tetap jalan.
 */
export default function UnifiedSidebar({ children }: { role?: "admin" | "user"; children: React.ReactNode }) {
  return <>{children}</>;
}