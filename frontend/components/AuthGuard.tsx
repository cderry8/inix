"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/authStore";

const PUBLIC_PREFIXES = ["/login", "/register"];

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const accessToken = useAuthStore((s) => s.accessToken);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    const publicRoute = PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));
    if (!accessToken && !publicRoute) router.replace("/login");
  }, [accessToken, pathname, router, mounted]);

  const publicRoute = PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));
  if (!mounted) return null;
  if (!accessToken && !publicRoute) return null;

  return <>{children}</>;
}
