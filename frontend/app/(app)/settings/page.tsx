"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AppShellFromUser } from "@/components/AppShellFromUser";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import type { User, Workspace } from "@/types";

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const workspaceId = user?.currentWorkspace || user?.workspaceId;

  // Profile states
  const [name, setName] = useState(user?.name || "");
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  // Invite states
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "member">("member");
  const [inviteMsg, setInviteMsg] = useState<string | null>(null);

  // Workspace members
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);

  useEffect(() => {
    if (!workspaceId) return;
    setIsLoadingMembers(true);
    api<Workspace>(`/workspaces/${workspaceId}`).then((r) => {
      if (r.ok && r.data) setWorkspace(r.data);
      setIsLoadingMembers(false);
    });
  }, [workspaceId]);

  async function updateProfile() {
    setIsUpdatingProfile(true);
    setProfileMsg(null);
    const r = await api<User>("/users/me", {
      method: "PATCH",
      body: JSON.stringify({ name: name.trim() }),
    });
    if (r.ok && r.data) {
      setUser({ ...user!, name: r.data.name });
      setProfileMsg("Profile updated successfully");
    } else {
      setProfileMsg(r.error || "Failed to update profile");
    }
    setIsUpdatingProfile(false);
  }

  async function invite() {
    setInviteMsg(null);
    if (!workspaceId) {
      setInviteMsg("No workspace selected");
      return;
    }
    const r = await api(`/workspaces/${workspaceId}/invite`, {
      method: "POST",
      body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole }),
    });
    if (!r.ok) setInviteMsg(r.error || "Failed");
    else if (
      r.status === 202 ||
      (r.data && typeof r.data === "object" && "mockEmailSent" in r.data && (r.data as { mockEmailSent?: boolean }).mockEmailSent)
    ) {
      setInviteMsg("Invitation email sent (mock).");
    } else {
      setInviteMsg("Member added successfully.");
      // Refresh workspace to show new member
      const wsRes = await api<Workspace>(`/workspaces/${workspaceId}`);
      if (wsRes.ok && wsRes.data) setWorkspace(wsRes.data);
    }
    setInviteEmail("");
  }

  async function updateMemberRole(userId: string, newRole: string) {
    if (!workspaceId) return;
    const r = await api(`/workspaces/${workspaceId}/members/${userId}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role: newRole }),
    });
    if (r.ok) {
      const wsRes = await api<Workspace>(`/workspaces/${workspaceId}`);
      if (wsRes.ok && wsRes.data) setWorkspace(wsRes.data);
    }
  }

  const members = (workspace?.members as unknown as Array<{ user: User; role: string }>) || [];
  const isOwner = workspace?.owner === user?._id || members.some(
    (m) => m.user._id === user?._id && m.role === "owner"
  );

  return (
    <AppShellFromUser title="Settings">
      <div className="mx-auto max-w-2xl space-y-8">
        <div>
          <h1 className="text-xl font-semibold">Settings</h1>
          <p className="text-sm text-white/45">Manage your profile, workspace, and team members.</p>
        </div>

        {/* Profile Section */}
        <section className="glass rounded-2xl p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-white/35">Profile</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="text-xs text-white/50">Name</label>
              <input
                className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/90 outline-none focus:ring-2 focus:ring-indigo-500/50"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="text-xs text-white/50">Email</label>
              <input
                disabled
                className="mt-1 w-full rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 text-sm text-white/50 outline-none"
                value={user?.email || ""}
              />
              <p className="mt-1 text-[10px] text-white/30">Email cannot be changed</p>
            </div>
            <div className="flex items-center gap-3">
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => void updateProfile()}
                disabled={isUpdatingProfile || !name.trim()}
                className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {isUpdatingProfile ? "Saving..." : "Save Profile"}
              </motion.button>
              {profileMsg && (
                <span className="text-sm text-indigo-200">{profileMsg}</span>
              )}
            </div>
          </div>
        </section>

        {/* Workspace Members Section */}
        <section className="glass rounded-2xl p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-white/35">Workspace Members</h2>
          <p className="mt-1 text-xs text-white/40">{workspace?.name || "Loading..."}</p>

          {isLoadingMembers ? (
            <div className="mt-4 space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-xl bg-white/5" />
              ))}
            </div>
          ) : members.length > 0 ? (
            <div className="mt-4 space-y-2">
              {members.map(({ user: member, role }) => (
                <div
                  key={member._id}
                  className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-white/90">{member.name}</p>
                    <p className="text-xs text-white/40">{member.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isOwner && member._id !== user?._id ? (
                      <select
                        value={role}
                        onChange={(e) => updateMemberRole(member._id, e.target.value)}
                        className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs outline-none"
                      >
                        <option value="member">Member</option>
                        <option value="admin">Admin</option>
                        <option value="owner">Owner</option>
                      </select>
                    ) : (
                      <span className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs text-white/60 capitalize">
                        {role}
                      </span>
                    )}
                    {member._id === user?._id && (
                      <span className="text-[10px] text-indigo-300">You</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-white/40">No members found</p>
          )}
        </section>

        {/* Invite Section */}
        {isOwner && (
          <section className="glass rounded-2xl p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white/35">Invite Member</h2>
            <p className="mt-1 text-xs text-white/40">
              Invite by email. If the user exists, they&apos;ll be added immediately.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
                placeholder="colleague@company.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && void invite()}
              />
              <select
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as "admin" | "member")}
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => void invite()}
                disabled={!inviteEmail.trim()}
                className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                Invite
              </motion.button>
            </div>
            {inviteMsg && <p className="mt-3 text-sm text-indigo-200">{inviteMsg}</p>}
          </section>
        )}

        {/* Keyboard Shortcuts */}
        <section className="glass rounded-2xl p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-white/35">Keyboard Shortcuts</h2>
          <div className="mt-4 grid gap-2 text-sm">
            <div className="flex items-center justify-between py-2 border-b border-white/[0.04]">
              <span className="text-white/70">Command Palette</span>
              <kbd className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-white/60">⌘ K</kbd>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-white/[0.04]">
              <span className="text-white/70">Search</span>
              <kbd className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-white/60">⌘ /</kbd>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-white/[0.04]">
              <span className="text-white/70">Keyboard Shortcuts Help</span>
              <kbd className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-white/60">?</kbd>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-white/70">New Document</span>
              <kbd className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-white/60">⌘ N</kbd>
            </div>
          </div>
        </section>
      </div>
    </AppShellFromUser>
  );
}
