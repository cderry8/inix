"use client";

import React, { useEffect } from "react";
import { SocketProvider } from "@/contexts/SocketContext";
import { api } from "@/lib/api";
import { normalizeUser } from "@/lib/user";
import { useAuthStore } from "@/stores/authStore";

function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (!accessToken) {
      useAuthStore.getState().setUser(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const r = await api<Record<string, unknown>>("/users/me");
      if (cancelled) return;
      if (r.ok && r.data) useAuthStore.getState().setUser(normalizeUser(r.data));
    })();
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SocketProvider>
      <AuthBootstrap>{children}</AuthBootstrap>
    </SocketProvider>
  );
}
