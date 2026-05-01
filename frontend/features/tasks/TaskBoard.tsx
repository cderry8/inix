"use client";

import { useEffect, useMemo, useState } from "react";
import { Reorder } from "framer-motion";
import { api } from "@/lib/api";
import type { Task } from "@/types";

const STATUSES: { key: Task["status"]; label: string }[] = [
  { key: "todo", label: "Todo" },
  { key: "in_progress", label: "In progress" },
  { key: "done", label: "Done" },
];

export function TaskBoard({ workspaceId }: { workspaceId: string }) {
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [title, setTitle] = useState("");
  const grouped = useMemo(() => {
    const g: Record<string, Task[]> = { todo: [], in_progress: [], done: [] };
    (tasks || []).forEach((t) => {
      g[t.status].push(t);
    });
    STATUSES.forEach((s) => {
      g[s.key].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    });
    return g;
  }, [tasks]);

  async function load() {
    const r = await api<Task[]>(`/tasks?workspaceId=${encodeURIComponent(workspaceId)}`);
    if (r.ok && r.data) setTasks(r.data);
  }

  useEffect(() => {
    void load();
  }, [workspaceId]);

  async function create() {
    if (!title.trim()) return;
    const r = await api<Task>("/tasks", {
      method: "POST",
      body: JSON.stringify({ workspaceId, title: title.trim(), status: "todo" }),
    });
    if (r.ok) {
      setTitle("");
      void load();
    }
  }

  async function persistColumn(status: Task["status"], next: Task[]) {
    const items = next.map((t, i) => ({ id: t._id, status, order: i }));
    await api("/tasks/reorder", {
      method: "POST",
      body: JSON.stringify({ workspaceId, items }),
    });
    void load();
  }

  async function patchStatus(id: string, status: Task["status"]) {
    await api(`/tasks/${id}?workspaceId=${encodeURIComponent(workspaceId)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    void load();
  }

  if (!tasks) return <div className="text-sm text-white/45">Loading tasks…</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Tasks</h1>
          <p className="text-sm text-white/45">Kanban with drag reorder inside columns.</p>
        </div>
        <div className="flex gap-2">
          <input
            className="w-56 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
            placeholder="New task…"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void create()}
          />
          <button
            type="button"
            onClick={() => void create()}
            className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-medium text-white"
          >
            Add
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {STATUSES.map((col) => (
          <div key={col.key} className="glass rounded-2xl p-3">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/40">
              {col.label}
            </p>
            <Reorder.Group
              axis="y"
              values={grouped[col.key]}
              onReorder={(next) => {
                setTasks((prev) => {
                  if (!prev) return prev;
                  const others = prev.filter((t) => t.status !== col.key);
                  return [...others, ...next.map((t) => ({ ...t, status: col.key }))];
                });
                void persistColumn(col.key, next);
              }}
              className="space-y-2"
            >
              {grouped[col.key].map((t) => (
                <Reorder.Item
                  key={t._id}
                  value={t}
                  className="cursor-grab rounded-xl border border-white/[0.06] bg-white/[0.04] p-3 active:cursor-grabbing"
                >
                  <p className="text-sm font-medium text-white/90">{t.title}</p>
                  <select
                    className="mt-2 w-full rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs outline-none"
                    value={t.status}
                    onChange={(e) => void patchStatus(t._id, e.target.value as Task["status"])}
                  >
                    <option value="todo">Todo</option>
                    <option value="in_progress">In progress</option>
                    <option value="done">Done</option>
                  </select>
                </Reorder.Item>
              ))}
            </Reorder.Group>
          </div>
        ))}
      </div>
    </div>
  );
}
