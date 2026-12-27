"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { OpenAuthPanel } from "@/components/auth/AuthPanel";

/** Tidak ada halaman daftar tersendiri: alamat /registrasi (termasuk ?next=) membuka panel di atas beranda. */
function Open() {
  return <OpenAuthPanel mode="register" next={useSearchParams().get("next")} />;
}

export default function RegistrasiPage() {
  return <Suspense fallback={null}><Open /></Suspense>;
}
