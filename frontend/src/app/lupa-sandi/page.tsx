"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { OpenAuthPanel } from "@/components/auth/AuthPanel";

/** Lupa kata sandi ada di dalam panel masuk; alamat lama (termasuk ?email=) membuka panel pada langkah itu. */
function Open() {
  return <OpenAuthPanel mode="forgot" email={useSearchParams().get("email") ?? undefined} />;
}

export default function LupaSandiPage() {
  return <Suspense fallback={null}><Open /></Suspense>;
}
