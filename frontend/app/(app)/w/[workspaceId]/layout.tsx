import { AppShell } from "@/components/AppShell";

export default function WorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { workspaceId: string };
}) {
  return <AppShell workspaceId={params.workspaceId}>{children}</AppShell>;
}
