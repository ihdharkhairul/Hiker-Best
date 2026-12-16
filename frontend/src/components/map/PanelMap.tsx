"use client";

import dynamic from "next/dynamic";

const MountainMap = dynamic(() => import("./MountainMap"), {
  ssr: false,
  loading: () => <div className="hb-card h-[420px] animate-pulse" />,
});

/** Peta gunung untuk dashboard panel: tautan detail tetap di dalam panel (tidak lompat ke landing page). */
export default function PanelMap({ role }: { role: "admin" | "user" }) {
  return <MountainMap detailBase={role === "admin" ? "/admin/gunung" : "/user/destinasi"} />;
}