import PanelShell from "@/components/PanelShell";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return <PanelShell role="user">{children}</PanelShell>;
}