"use client";

import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import { CommandPalette } from "@/components/CommandPalette";
import { KeyboardShortcuts } from "@/components/KeyboardShortcuts";
import { useWorkspaceSocket } from "@/hooks/useWorkspaceSocket";

export function AppShell({
  workspaceId,
  title,
  children,
}: {
  workspaceId: string;
  title?: string;
  children: React.ReactNode;
}) {
  useWorkspaceSocket(workspaceId);
  return (
    <div className="flex h-screen min-h-0 overflow-hidden">
      <Sidebar workspaceId={workspaceId} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar workspaceId={workspaceId} title={title} />
        <main className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
      <CommandPalette workspaceId={workspaceId} />
      <KeyboardShortcuts />
    </div>
  );
}
