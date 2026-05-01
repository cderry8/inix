"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Workspace } from "@/types";
import { useAuthStore } from "@/stores/authStore";
import { NotificationsDropdown } from "./NotificationsDropdown";

const nav = (wid: string) =>
  [
    { href: `/w/${wid}`, label: "Overview", icon: "◎" },
    { href: `/w/${wid}/documents`, label: "Documents", icon: "▤" },
    { href: `/w/${wid}/tasks`, label: "Tasks", icon: "▦" },
    { href: `/w/${wid}/chat`, label: "Chat", icon: "💬" },
  ] as const;

export function Sidebar({ workspaceId }: { workspaceId: string }) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [open, setOpen] = useState(true);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const r = await api<Workspace[]>("/workspaces");
      if (!cancelled && r.ok && r.data) setWorkspaces(r.data);
    })();
    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  async function switchWs(id: string) {
    await api("/workspaces/switch", {
      method: "POST",
      body: JSON.stringify({ workspaceId: id }),
    });
    if (user) setUser({ ...user, currentWorkspace: id, workspaceId: id });
    window.location.href = `/w/${id}`;
  }

  return (
    <motion.aside
      initial={false}
      animate={{ width: open ? 260 : 72 }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      className="relative flex h-full shrink-0 flex-col border-r border-white/[0.06] bg-white/[0.02]"
    >
      <div className="flex items-center justify-between px-3 py-4">
        <AnimatePresence initial={false}>
          {open ? (
            <motion.span
              key="brand"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="truncate px-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/40"
            >
              Inix
            </motion.span>
          ) : null}
        </AnimatePresence>
        <button
          type="button"
          aria-label="Toggle sidebar"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs text-white/70 transition hover:border-white/20 hover:bg-white/10"
        >
          {open ? "⟨" : "⟩"}
        </button>
      </div>

      <div className="px-2">
        <label className="px-2 text-[10px] font-medium uppercase tracking-wider text-white/35">
          Workspace
        </label>
        <select
          className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-2 py-2 text-xs text-white/80 outline-none focus:ring-2 focus:ring-indigo-500/50"
          value={workspaceId}
          onChange={(e) => switchWs(e.target.value)}
        >
          {workspaces.map((w) => (
            <option key={w._id} value={w._id} className="bg-neutral-900">
              {w.name}
            </option>
          ))}
        </select>
      </div>

      <nav className="mt-6 flex flex-1 flex-col gap-1 px-2">
        {nav(workspaceId).map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={clsx(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                  active
                    ? "bg-white/10 text-white shadow-glow"
                    : "text-white/55 hover:bg-white/[0.05] hover:text-white/85"
                )}
              >
                <span className="text-base opacity-80">{item.icon}</span>
                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="truncate"
                    >
                      {item.label}
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-1 border-t border-white/[0.06] p-2">
        <div className={open ? "" : "flex justify-center"}>
          {open ? (
            <NotificationsDropdown workspaceId={workspaceId} />
          ) : (
            <Link
              href="/notifications"
              className="flex items-center justify-center rounded-xl p-2 text-white/55 hover:bg-white/[0.05] hover:text-white/85"
            >
              <span className="text-base">🔔</span>
            </Link>
          )}
        </div>
        <Link href="/settings">
          <div className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/55 hover:bg-white/[0.05] hover:text-white/85">
            <span>⚙</span>
            {open ? <span>Settings</span> : null}
          </div>
        </Link>
      </div>
    </motion.aside>
  );
}
