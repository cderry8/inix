"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { api } from "@/lib/api";
import { useSocketIO } from "@/contexts/SocketContext";
import type { Workspace } from "@/types";

interface ActivityRow {
  _id: string;
  action: string;
  entityType: string;
  createdAt: string;
  actor?: { name: string };
  meta?: Record<string, unknown>;
}

export function Overview({ workspaceId }: { workspaceId: string }) {
  const socket = useSocketIO();
  const [workspaceName, setWorkspaceName] = useState("Workspace");
  const [activity, setActivity] = useState<ActivityRow[] | null>(null);
  const [online, setOnline] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const w = await api<Workspace>(`/workspaces/${workspaceId}`);
      if (!cancelled && w.ok && w.data) setWorkspaceName(w.data.name);
    })();
    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const r = await api<ActivityRow[]>(`/workspaces/${workspaceId}/activity`);
      if (!cancelled && r.ok && r.data) setActivity(r.data);
    })();
    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  useEffect(() => {
    if (!socket) return;
    const onPres = (payload: { workspaceId: string; online: { id: string; name: string }[] }) => {
      if (payload.workspaceId !== workspaceId) return;
      setOnline(payload.online || []);
    };
    socket.on("presence_update", onPres);
    return () => {
      socket.off("presence_update", onPres);
    };
  }, [socket, workspaceId]);

  return (
    <div className="space-y-8">
      <div>
        <motion.h1
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-semibold tracking-tight"
        >
          {workspaceName}
        </motion.h1>
        <p className="mt-1 text-sm text-white/45">Live presence, activity, and quick links.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Link href={`/w/${workspaceId}/documents`} className="elevate glass block rounded-2xl p-5">
          <p className="text-xs uppercase tracking-wider text-white/35">Documents</p>
          <p className="mt-2 text-lg font-medium">Notes & specs</p>
          <p className="mt-1 text-xs text-white/40">Real-time rich-text editing.</p>
        </Link>
        <Link href={`/w/${workspaceId}/chat`} className="elevate glass block rounded-2xl p-5">
          <p className="text-xs uppercase tracking-wider text-white/35">Chat</p>
          <p className="mt-2 text-lg font-medium">Channels & DM</p>
          <p className="mt-1 text-xs text-white/40">Socket-powered messaging.</p>
        </Link>
        <Link href={`/w/${workspaceId}/tasks`} className="elevate glass block rounded-2xl p-5">
          <p className="text-xs uppercase tracking-wider text-white/35">Tasks</p>
          <p className="mt-2 text-lg font-medium">Board</p>
          <p className="mt-1 text-xs text-white/40">Assign, move, ship.</p>
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/35">Online now</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {online.length === 0 ? (
              <span className="text-sm text-white/40">No one else online (or join a tab).</span>
            ) : (
              online.map((u) => (
                <span
                  key={u.id}
                  className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200"
                >
                  {u.name}
                </span>
              ))
            )}
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/35">Recent activity</p>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            {(activity || []).slice(0, 8).map((a) => (
              <li key={a._id} className="flex justify-between gap-2 border-b border-white/[0.04] pb-2">
                <span className="truncate">
                  <span className="text-white/90">{a.actor?.name || "Someone"}</span>{" "}
                  <span className="text-white/40">{a.action}</span>{" "}
                  <span className="text-white/55">{a.entityType}</span>
                </span>
                <span className="shrink-0 text-[10px] text-white/35">
                  {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}
                </span>
              </li>
            ))}
            {!activity?.length ? <li className="text-white/40">No activity yet.</li> : null}
          </ul>
        </div>
      </div>
    </div>
  );
}
