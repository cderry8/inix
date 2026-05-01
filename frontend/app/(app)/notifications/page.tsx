"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { AppShellFromUser } from "@/components/AppShellFromUser";
import { api } from "@/lib/api";
import type { NotificationItem } from "@/types";
import { formatDistanceToNow } from "date-fns";

export default function NotificationsPage() {
  const router = useRouter();
  const [items, setItems] = useState<NotificationItem[] | null>(null);

  useEffect(() => {
    void (async () => {
      const r = await api<NotificationItem[]>("/notifications");
      if (r.ok && r.data) setItems(r.data);
    })();
  }, []);

  async function markRead(id: string) {
    await api(`/notifications/${id}/read`, { method: "PATCH" });
    setItems((prev) => (prev ? prev.map((n) => (n._id === id ? { ...n, read: true } : n)) : prev));
  }

  async function markAll() {
    await api("/notifications/read-all", { method: "POST" });
    setItems((prev) => (prev ? prev.map((n) => ({ ...n, read: true })) : prev));
  }

  return (
    <AppShellFromUser title="Notifications">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-xl font-semibold">Inbox</h1>
          <button
            type="button"
            onClick={() => void markAll()}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70"
          >
            Mark all read
          </button>
        </div>
        <div className="space-y-2">
          {(items || []).map((n) => (
            <motion.button
              key={n._id}
              type="button"
              layout
              onClick={() => {
                void markRead(n._id);
                if (n.link) router.push(n.link);
              }}
              className={`flex w-full items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                n.read
                  ? "border-white/[0.06] bg-white/[0.03]"
                  : "border-indigo-500/30 bg-indigo-500/10"
              }`}
            >
              <div>
                <p className="text-sm text-white/90">{n.message}</p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-white/35">{n.type}</p>
              </div>
              <span className="shrink-0 text-[10px] text-white/35">
                {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
              </span>
            </motion.button>
          ))}
          {items?.length === 0 ? <p className="text-sm text-white/45">You’re all caught up.</p> : null}
        </div>
      </div>
    </AppShellFromUser>
  );
}
