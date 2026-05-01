"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { GlassPanel } from "@/components/GlassPanel";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import type { Workspace } from "@/types";
import { normalizeUser } from "@/lib/user";

export default function WelcomePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [name, setName] = useState("My workspace");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function create() {
    setErr(null);
    setLoading(true);
    const r = await api<Workspace>("/workspaces", {
      method: "POST",
      body: JSON.stringify({ name }),
    });
    setLoading(false);
    if (!r.ok || !r.data) {
      setErr(r.error || "Failed");
      return;
    }
    const me = await api<Record<string, unknown>>("/users/me");
    if (me.ok && me.data) setUser(normalizeUser(me.data));
    router.replace(`/w/${r.data._id}`);
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <GlassPanel className="w-full max-w-md p-8">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-semibold">Welcome{user?.name ? `, ${user.name}` : ""}</h1>
          <p className="mt-2 text-sm text-white/50">Create your first workspace to get started.</p>
          <div className="mt-8 space-y-4">
            <div>
              <label className="text-xs uppercase tracking-wider text-white/40">Workspace name</label>
              <input
                className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500/50"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            {err ? <p className="text-sm text-rose-400">{err}</p> : null}
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={create}
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 disabled:opacity-60"
            >
              {loading ? "Creating…" : "Create workspace"}
            </motion.button>
          </div>
        </motion.div>
      </GlassPanel>
    </div>
  );
}
