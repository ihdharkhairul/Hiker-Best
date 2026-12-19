"use client";

import { useParams } from "next/navigation";
import MountainDetail from "@/components/MountainDetail";

/** Detail gunung publik; data dari API, sama dengan detail di panel pendaki dan admin. */
export default function DetailGunungPage() {
  const { slug } = useParams<{ slug: string }>();
  return <MountainDetail role="public" slug={slug} />;
}
