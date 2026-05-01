"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import type { Workspace } from "@/types";

export function AppShellFromUser({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [fallback, setFallback] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const wid = user?.currentWorkspace || user?.workspaceId || null;
      if (wid) {
        if (!cancelled) setFallback(wid);
        return;
      }
      const r = await api<Workspace[]>("/workspaces");
      if (cancelled) return;
      if (r.ok && r.data && r.data.length) setFallback(r.data[0]._id);
      else router.replace("/welcome");
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.currentWorkspace, user?.workspaceId, router]);

  if (!fallback) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8 text-sm text-white/50">
        Loading…
      </div>
    );
  }

  return (
    <AppShell workspaceId={fallback} title={title}>
      {children}
    </AppShell>
  );
}
