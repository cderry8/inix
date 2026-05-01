"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AppShellFromUser } from "@/components/AppShellFromUser";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "member">("member");
  const [msg, setMsg] = useState<string | null>(null);
  const workspaceId = user?.currentWorkspace || user?.workspaceId;

  async function invite() {
    setMsg(null);
    if (!workspaceId) {
      setMsg("No workspace selected");
      return;
    }
    const r = await api(`/workspaces/${workspaceId}/invite`, {
      method: "POST",
      body: JSON.stringify({ email: email.trim(), role }),
    });
    if (!r.ok) setMsg(r.error || "Failed");
    else if (
      r.status === 202 ||
      (r.data && typeof r.data === "object" && "mockEmailSent" in r.data && (r.data as { mockEmailSent?: boolean }).mockEmailSent)
    ) {
      setMsg("Mock invitation email sent.");
    } else setMsg("Member added.");
  }

  return (
    <AppShellFromUser title="Settings">
      <div className="mx-auto max-w-xl space-y-8">
        <div>
          <h1 className="text-xl font-semibold">Settings</h1>
          <p className="text-sm text-white/45">Profile and workspace invites.</p>
        </div>
        <div className="glass rounded-2xl p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/35">Profile</p>
          <p className="mt-2 text-sm text-white/80">{user?.name}</p>
          <p className="text-xs text-white/45">{user?.email}</p>
        </div>
        <div className="glass rounded-2xl p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/35">Invite member</p>
          <p className="mt-1 text-xs text-white/40">
            Mock email: if the user exists they’re added; otherwise we simulate an email.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
              placeholder="colleague@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <select
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
              value={role}
              onChange={(e) => setRole(e.target.value as "admin" | "member")}
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => void invite()}
              className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-medium text-white"
            >
              Invite
            </motion.button>
          </div>
          {msg ? <p className="mt-3 text-sm text-indigo-200">{msg}</p> : null}
        </div>
      </div>
    </AppShellFromUser>
  );
}
