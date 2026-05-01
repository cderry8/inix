"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LandingPage } from "@/features/landing/LandingPage";
import { Skeleton } from "@/components/Skeleton";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import type { Workspace } from "@/types";

export default function RootPage() {
  const router = useRouter();
  const accessToken = useAuthStore((s) => s.accessToken);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted || !accessToken) return;
    let cancelled = false;
    (async () => {
      const r = await api<Workspace[]>("/workspaces");
      if (cancelled) return;
      if (!r.ok || !r.data) {
        router.replace("/welcome");
        return;
      }
      const list = r.data;
      if (list.length === 0) {
        router.replace("/welcome");
        return;
      }
      const u = useAuthStore.getState().user;
      const pick =
        u?.currentWorkspace && list.some((w) => w._id === u.currentWorkspace)
          ? u.currentWorkspace
          : list[0]._id;
      router.replace(`/w/${pick}`);
    })();
    return () => {
      cancelled = true;
    };
  }, [mounted, accessToken, router]);

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07080f] p-8">
        <div className="h-2 w-32 shimmer rounded-full bg-white/10" />
      </div>
    );
  }

  if (accessToken) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07080f] p-8">
        <div className="w-full max-w-sm space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-3/4" />
        </div>
      </div>
    );
  }

  return <LandingPage />;
}
