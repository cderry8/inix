"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { NotificationItem } from "@/types";
import { formatDistanceToNow } from "date-fns";

export function NotificationsDropdown({ workspaceId }: { workspaceId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[] | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load notifications
  useEffect(() => {
    const load = async () => {
      const r = await api<NotificationItem[]>("/notifications");
      if (r.ok && r.data) {
        setItems(r.data);
        setUnreadCount(r.data.filter((n) => !n.read).length);
      }
    };
    load();
  }, [open]);

  // Close on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  async function markRead(id: string) {
    await api(`/notifications/${id}/read`, { method: "PATCH" });
    setItems((prev) => (prev ? prev.map((n) => (n._id === id ? { ...n, read: true } : n)) : prev));
    setUnreadCount((c) => Math.max(0, c - 1));
  }

  async function markAll() {
    await api("/notifications/read-all", { method: "POST" });
    setItems((prev) => (prev ? prev.map((n) => ({ ...n, read: true })) : prev));
    setUnreadCount(0);
  }

  const recentItems = items?.slice(0, 5) || [];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/55 transition hover:bg-white/[0.05] hover:text-white/85"
      >
        <span className="text-base">🔔</span>
        <span className="hidden sm:inline">Notifications</span>
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-500 px-1 text-[10px] font-medium text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-white/10 bg-[#0d0f18]/98 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] p-3">
              <h3 className="text-sm font-semibold text-white/90">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAll}
                  className="text-xs text-indigo-300 hover:text-indigo-200"
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto">
              {recentItems.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-white/40">
                  No notifications yet
                </p>
              ) : (
                <div className="divide-y divide-white/[0.04]">
                  {recentItems.map((n) => (
                    <button
                      key={n._id}
                      type="button"
                      onClick={() => {
                        void markRead(n._id);
                        setOpen(false);
                        if (n.link) router.push(n.link);
                      }}
                      className={`flex w-full items-start gap-3 p-3 text-left transition hover:bg-white/[0.03] ${
                        n.read ? "opacity-60" : ""
                      }`}
                    >
                      <span
                        className={`mt-0.5 h-2 w-2 rounded-full ${
                          n.read ? "bg-white/20" : "bg-indigo-400"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm text-white/90">{n.message}</p>
                        <p className="mt-0.5 text-[10px] text-white/40">
                          {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-white/[0.06] p-2">
              <Link
                href="/notifications"
                onClick={() => setOpen(false)}
                className="block rounded-xl px-3 py-2 text-center text-sm text-white/60 transition hover:bg-white/[0.05] hover:text-white/90"
              >
                View all notifications
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
