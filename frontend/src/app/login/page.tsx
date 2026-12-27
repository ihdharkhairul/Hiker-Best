"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { OpenAuthPanel } from "@/components/auth/AuthPanel";

/** Tidak ada halaman masuk tersendiri: alamat /login (termasuk ?next=) membuka panel di atas beranda. */
function Open() {
  return <OpenAuthPanel mode="login" next={useSearchParams().get("next")} />;
}

export default function LoginPage() {
  return <Suspense fallback={null}><Open /></Suspense>;
}
