"use client";

import { usePathname } from "next/navigation";
import NavbarLiquid from "./NavbarLiquid";
import FooterLiquid from "./FooterLiquid";

/** Navbar/footer landing hanya untuk halaman publik. Panel user/admin punya topbar sendiri (AppTopbar). */
export default function PublicChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (/^\/(user|admin)(\/|$)/.test(pathname)) return <div className="flex-1">{children}</div>;
  return (
    <>
      <NavbarLiquid />
      <div className="flex-1 pb-28 lg:pb-0">{children}</div>
      <FooterLiquid />
    </>
  );
}