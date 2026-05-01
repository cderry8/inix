"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import { useSocketIO } from "@/contexts/SocketContext";
import type { Channel, ChatMessage, User } from "@/types";
import { formatDistanceToNow } from "date-fns";
import { useAuthStore } from "@/stores/authStore";

export function ChatPanel({ workspaceId }: { workspaceId: string }) {
  const socket = useSocketIO();
  const me = useAuthStore((s) => s.user);
  const [channels, setChannels] = useState<Channel[] | null>(null);
  const [dms, setDms] = useState<Channel[] | null>(null);
  const [active, setActive] = useState<Channel | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState<string | null>(null);
  const typingClear = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [members, setMembers] = useState<User[]>([]);

  async function refreshMeta() {
    const [ch, dm, ws] = await Promise.all([
      api<Channel[]>(`/messages/channels?workspaceId=${encodeURIComponent(workspaceId)}`),
      api<Channel[]>(`/messages/dm?workspaceId=${encodeURIComponent(workspaceId)}`),
      api<{ members: { user: User }[] }>(`/workspaces/${workspaceId}`),
    ]);
    if (ch.ok && ch.data) setChannels(ch.data);
    if (dm.ok && dm.data) setDms(dm.data);
    if (ws.ok && ws.data && "members" in ws.data) {
      setMembers((ws.data.members as { user: User }[]).map((m) => m.user));
    }
  }

  useEffect(() => {
    void refreshMeta();
  }, [workspaceId]);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    (async () => {
      const r = await api<ChatMessage[]>(
        `/messages/channels/${active._id}?workspaceId=${encodeURIComponent(workspaceId)}`
      );
      if (!cancelled && r.ok && r.data) setMessages(r.data);
    })();
    return () => {
      cancelled = true;
    };
  }, [active?._id, workspaceId]);

  useEffect(() => {
    if (!socket) return;
    const onNew = (payload: { channelId: string; message: ChatMessage }) => {
      if (!active || payload.channelId !== active._id) return;
      setMessages((prev) => [...prev.filter((m) => m._id !== payload.message._id), payload.message]);
    };
    const onTyping = (payload: { channelId: string; user: { name: string }; typing: boolean }) => {
      if (!active || payload.channelId !== active._id) return;
      if (payload.typing) {
        setTyping(payload.user.name);
        if (typingClear.current) clearTimeout(typingClear.current);
        typingClear.current = setTimeout(() => setTyping(null), 1500);
      } else if (typing === payload.user.name) setTyping(null);
    };
    socket.on("new_message", onNew);
    socket.on("chat_typing", onTyping);
    return () => {
      socket.off("new_message", onNew);
      socket.off("chat_typing", onTyping);
    };
  }, [socket, active?._id, typing]);

  const title = useMemo(() => {
    if (!active) return "Chat";
    if (active.type === "dm") {
      const other = active.participants?.find((p) => p._id !== me?._id);
      return other ? `DM · ${other.name}` : "Direct message";
    }
    return `#${active.name || "channel"}`;
  }, [active, me?._id]);

  async function send() {
    if (!active || !text.trim()) return;
    const mentions: string[] = [];
    for (const u of members) {
      if (text.includes(`@${u.name}`)) mentions.push(u._id);
    }
    const r = await api<ChatMessage>(`/messages/channels/${active._id}`, {
      method: "POST",
      body: JSON.stringify({
        workspaceId,
        content: text.trim(),
        mentions,
      }),
    });
    if (r.ok && r.data) {
      setMessages((prev) => [...prev, r.data!]);
      setText("");
    }
  }

  async function openDm(otherId: string) {
    const r = await api<Channel>("/messages/dm", {
      method: "POST",
      body: JSON.stringify({ workspaceId, otherUserId: otherId }),
    });
    if (r.ok && r.data) {
      setActive(r.data);
      setDms((prev) => {
        const list = prev || [];
        if (list.some((c) => c._id === r.data!._id)) return list;
        return [...list, r.data!];
      });
    }
  }

  return (
    <div className="grid min-h-[70vh] gap-4 lg:grid-cols-[240px_1fr]">
      <div className="glass space-y-3 rounded-2xl p-3">
        <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-white/35">Channels</p>
        <div className="space-y-1">
          {(channels || []).map((c) => (
            <button
              key={c._id}
              type="button"
              onClick={() => setActive(c)}
              className={`w-full rounded-lg px-2 py-2 text-left text-sm transition ${
                active?._id === c._id ? "bg-white/15 text-white" : "text-white/55 hover:bg-white/10"
              }`}
            >
              #{c.name}
            </button>
          ))}
        </div>
        <p className="px-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-white/35">
          Direct messages
        </p>
        <div className="space-y-1">
          {(dms || []).map((c) => (
            <button
              key={c._id}
              type="button"
              onClick={() => setActive(c)}
              className={`w-full rounded-lg px-2 py-2 text-left text-sm transition ${
                active?._id === c._id ? "bg-white/15 text-white" : "text-white/55 hover:bg-white/10"
              }`}
            >
              {c.participants
                ?.filter((p) => p._id !== me?._id)
                .map((p) => p.name)
                .join(", ") || "DM"}
            </button>
          ))}
        </div>
        <div className="border-t border-white/[0.06] pt-3">
          <p className="mb-1 text-[10px] uppercase tracking-wider text-white/35">Start DM</p>
          <div className="flex gap-2">
            <input
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-xs outline-none"
              placeholder="user@email.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
            <button
              type="button"
              className="rounded-lg border border-white/10 bg-white/5 px-2 text-xs"
              onClick={async () => {
                const r = await api<{ user: { id: string } | null }>(
                  `/users/lookup?email=${encodeURIComponent(inviteEmail)}`
                );
                if (r.ok && r.data?.user?.id) void openDm(r.data.user.id);
              }}
            >
              Go
            </button>
          </div>
        </div>
      </div>

      <div className="glass flex min-h-[480px] flex-col overflow-hidden rounded-2xl">
        <div className="border-b border-white/[0.06] px-4 py-3">
          <p className="text-sm font-medium text-white/90">{title}</p>
          <AnimatePresence>
            {typing ? (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xs text-indigo-300/90"
              >
                {typing} is typing…
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto px-4 py-3">
          {messages.map((m) => (
            <div key={m._id} className="rounded-xl bg-white/[0.03] px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-white/85">
                  {typeof m.sender === "object" ? m.sender.name : "User"}
                </span>
                <span className="text-[10px] text-white/35">
                  {formatDistanceToNow(new Date(m.createdAt), { addSuffix: true })}
                </span>
              </div>
              <p className="mt-1 text-sm text-white/75">{m.content}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-white/[0.06] p-3">
          <div className="flex gap-2">
            <input
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
              placeholder="Message… (@Name for mention)"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (active) {
                  socket?.emit("chat_typing", {
                    channelId: active._id,
                    workspaceId,
                    typing: true,
                  });
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
            />
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => void send()}
              className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-medium text-white"
            >
              Send
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
