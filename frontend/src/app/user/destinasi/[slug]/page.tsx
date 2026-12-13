"use client";

import { useParams } from "next/navigation";
import MountainDetail from "@/components/MountainDetail";

export default function UserMountainDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  return <MountainDetail role="user" slug={slug} />;
}