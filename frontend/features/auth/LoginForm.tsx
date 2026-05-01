"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { GlassPanel } from "@/components/GlassPanel";
import { api } from "@/lib/api";
import { normalizeUser } from "@/lib/user";
import { useAuthStore } from "@/stores/authStore";

export function LoginForm() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    const r = await api<{ user: Record<string, unknown>; accessToken: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setLoading(false);
    if (!r.ok) {
      setErr(r.error || "Login failed");
      return;
    }
    const u = normalizeUser(r.data!.user);
    setAuth(u, r.data!.accessToken);
    router.replace("/");
  }

  return (
    <GlassPanel className="w-full max-w-md p-8">
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="mt-2 text-sm text-white/50">Sign in to your workspace.</p>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div>
            <label className="text-xs uppercase tracking-wider text-white/40">Email</label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm outline-none ring-indigo-500/0 transition focus:ring-2"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-white/40">Password</label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm outline-none ring-indigo-500/0 transition focus:ring-2"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {err ? <p className="text-sm text-rose-400">{err}</p> : null}
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Continue"}
          </motion.button>
        </form>
        <p className="mt-6 text-center text-sm text-white/45">
          New here?{" "}
          <Link href="/register" className="text-indigo-300 hover:text-indigo-200">
            Create account
          </Link>
        </p>
      </motion.div>
    </GlassPanel>
  );
}
