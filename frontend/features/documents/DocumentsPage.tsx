"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { api } from "@/lib/api";
import type { Doc, Folder } from "@/types";
import { Skeleton } from "@/components/Skeleton";

export function DocumentsPage({ workspaceId }: { workspaceId: string }) {
  const [docs, setDocs] = useState<Doc[] | null>(null);
  const [folders, setFolders] = useState<Folder[] | null>(null);
  const [folderId, setFolderId] = useState<string | "root">("root");
  const [creating, setCreating] = useState(false);

  async function load() {
    const q =
      folderId === "root"
        ? `?workspaceId=${encodeURIComponent(workspaceId)}&folder=null`
        : `?workspaceId=${encodeURIComponent(workspaceId)}&folder=${encodeURIComponent(folderId)}`;
    const [d, f] = await Promise.all([
      api<Doc[]>(`/documents${q}`),
      api<Folder[]>(`/workspaces/${workspaceId}/folders`),
    ]);
    if (d.ok && d.data) setDocs(d.data);
    if (f.ok && f.data) setFolders(f.data);
  }

  useEffect(() => {
    void load();
  }, [workspaceId, folderId]);

  async function createDoc() {
    setCreating(true);
    const r = await api<Doc>("/documents", {
      method: "POST",
      body: JSON.stringify({
        workspaceId,
        title: "Untitled",
        content: "<p></p>",
        folder: folderId === "root" ? null : folderId,
      }),
    });
    setCreating(false);
    if (r.ok && r.data) window.location.href = `/w/${workspaceId}/documents/${r.data._id}`;
  }

  if (!docs || !folders) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Documents</h1>
          <p className="text-sm text-white/45">Folders, notes, and live co-editing.</p>
        </div>
        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={() => void createDoc()}
          disabled={creating}
          className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2 text-sm font-medium text-white shadow-glow disabled:opacity-60"
        >
          {creating ? "Creating…" : "New document"}
        </motion.button>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        <button
          type="button"
          onClick={() => setFolderId("root")}
          className={`rounded-lg px-3 py-1.5 ${folderId === "root" ? "bg-white/15" : "bg-white/5"}`}
        >
          Root
        </button>
        {folders.map((f) => (
          <button
            key={f._id}
            type="button"
            onClick={() => setFolderId(f._id)}
            className={`rounded-lg px-3 py-1.5 ${folderId === f._id ? "bg-white/15" : "bg-white/5"}`}
          >
            {f.name}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {docs.map((d, i) => (
          <motion.div
            key={d._id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className="elevate glass rounded-2xl p-4"
          >
            <Link href={`/w/${workspaceId}/documents/${d._id}`} className="block">
              <p className="font-medium text-white/90">{d.title}</p>
              <p className="mt-1 line-clamp-2 text-xs text-white/40">Updated {new Date(d.updatedAt).toLocaleString()}</p>
            </Link>
          </motion.div>
        ))}
        {docs.length === 0 ? (
          <p className="text-sm text-white/45">No documents yet — create one.</p>
        ) : null}
      </div>
    </div>
  );
}
