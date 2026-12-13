"use client";

import { useParams } from "next/navigation";
import MountainDetail from "@/components/MountainDetail";

export default function AdminMountainDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  return <MountainDetail role="admin" slug={slug} />;
}