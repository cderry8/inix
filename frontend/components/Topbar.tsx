"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import type { Doc, ChatMessage, Task } from "@/types";

export function Topbar({
  workspaceId,
  title,
}: {
  workspaceId: string;
  title?: string;
}) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logoutLocal = useAuthStore((s) => s.logoutLocal);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<{
    documents: Doc[];
    messages: ChatMessage[];
    tasks: Task[];
  } | null>(null);

  const runSearch = useCallback(async () => {
    if (!q.trim()) {
      setResults(null);
      return;
    }
    const r = await api<{
      documents: Doc[];
      messages: ChatMessage[];
      tasks: Task[];
    }>(`/search?q=${encodeURIComponent(q)}&workspaceId=${encodeURIComponent(workspaceId)}`);
    if (r.ok && r.data) setResults(r.data);
  }, [q, workspaceId]);

  useEffect(() => {
    const t = setTimeout(runSearch, 220);
    return () => clearTimeout(t);
  }, [runSearch]);

  async function logout() {
    await api("/auth/logout", { method: "POST" });
    logoutLocal();
    router.replace("/login");
  }

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-4 backdrop-blur-xl">
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs uppercase tracking-wider text-white/35">Workspace</p>
        <p className="truncate text-sm font-medium text-white/90">{title || "Dashboard"}</p>
      </div>
      <div className="relative mx-4 hidden max-w-md flex-1 md:block">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          placeholder="Search docs, messages, tasks…"
          className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/90 outline-none ring-indigo-500/0 transition focus:ring-2"
        />
        <AnimatePresence>
          {open && results && (results.documents.length || results.messages.length || results.tasks.length) ? (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="absolute left-0 right-0 top-11 z-50 max-h-80 overflow-auto rounded-xl border border-white/10 bg-[#0d0f18]/95 p-2 shadow-xl backdrop-blur-xl"
            >
              {results.documents.map((d) => (
                <button
                  key={d._id}
                  type="button"
                  className="block w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-white/10"
                  onMouseDown={() => router.push(`/w/${workspaceId}/documents/${d._id}`)}
                >
                  <span className="text-white/40">Doc · </span>
                  {d.title}
                </button>
              ))}
              {results.tasks.map((t) => (
                <button
                  key={t._id}
                  type="button"
                  className="block w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-white/10"
                  onMouseDown={() => router.push(`/w/${workspaceId}/tasks`)}
                >
                  <span className="text-white/40">Task · </span>
                  {t.title}
                </button>
              ))}
              {results.messages.map((m) => (
                <button
                  key={m._id}
                  type="button"
                  className="block w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-white/10"
                  onMouseDown={() => router.push(`/w/${workspaceId}/chat`)}
                >
                  <span className="text-white/40">Message · </span>
                  {m.content.slice(0, 80)}
                </button>
              ))}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden text-right text-xs sm:block">
          <p className="font-medium text-white/85">{user?.name}</p>
          <p className="text-white/40">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={() => logout()}
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 transition hover:border-white/20 hover:bg-white/10"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
