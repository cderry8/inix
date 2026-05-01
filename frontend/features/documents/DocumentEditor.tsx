"use client";

import { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { motion, AnimatePresence } from "framer-motion";
import { useSocketIO } from "@/contexts/SocketContext";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import type { Doc } from "@/types";
import clsx from "clsx";

export function DocumentEditor({
  workspaceId,
  documentId,
  initial,
}: {
  workspaceId: string;
  documentId: string;
  initial: Doc;
}) {
  const socket = useSocketIO();
  const user = useAuthStore((s) => s.user);
  const remote = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [typers, setTypers] = useState<string[]>([]);
  const [title, setTitle] = useState(initial.title);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Placeholder.configure({ placeholder: "Write something…" }),
    ],
    content: initial.content || "",
    editorProps: {
      attributes: {
        class:
          "max-w-none min-h-[360px] px-4 py-3 text-[15px] leading-relaxed text-white/90 focus:outline-none [&_h1]:text-3xl [&_h1]:font-semibold [&_h2]:mt-4 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-4 [&_ol]:list-decimal [&_ul]:list-disc",
      },
    },
    onUpdate: ({ editor: ed }) => {
      if (remote.current) return;
      const html = ed.getHTML();
      socket?.emit("document_update", { documentId, content: html });
      socket?.emit("document_typing", { documentId, typing: true });
      if (typingTimer.current) clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(() => {
        socket?.emit("document_typing", { documentId, typing: false });
      }, 1000);
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        void api(`/documents/${documentId}?workspaceId=${encodeURIComponent(workspaceId)}`, {
          method: "PATCH",
          body: JSON.stringify({ content: html, title }),
        });
      }, 900);
    },
  });

  useEffect(() => {
    if (!socket || !editor) return;
    socket.emit("join_document", { documentId, workspaceId });
    const onUpd = (payload: {
      documentId: string;
      content?: string;
      title?: string;
      from: { id: string };
    }) => {
      if (payload.documentId !== documentId) return;
      if (payload.from.id === user?._id) return;
      if (payload.title != null) setTitle(payload.title);
      if (payload.content != null) {
        remote.current = true;
        editor.commands.setContent(payload.content, { emitUpdate: false });
        remote.current = false;
      }
    };
    const onTyping = (payload: {
      documentId: string;
      user: { name: string };
      typing: boolean;
    }) => {
      if (payload.documentId !== documentId) return;
      setTypers((prev) => {
        const name = payload.user.name;
        if (payload.typing) {
          const next = prev.filter((n) => n !== name);
          next.push(name);
          return next;
        }
        return prev.filter((n) => n !== name);
      });
    };
    socket.on("document_update", onUpd);
    socket.on("document_typing", onTyping);
    return () => {
      socket.off("document_update", onUpd);
      socket.off("document_typing", onTyping);
      socket.emit("leave_document", { documentId, workspaceId });
    };
  }, [socket, editor, documentId, workspaceId, user?._id]);

  async function persistTitle(next: string) {
    setTitle(next);
    await api(`/documents/${documentId}?workspaceId=${encodeURIComponent(workspaceId)}`, {
      method: "PATCH",
      body: JSON.stringify({ title: next }),
    });
    socket?.emit("document_update", { documentId, title: next });
  }

  if (!editor) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-3">
      <input
        className="w-full border-b border-white/10 bg-transparent px-4 py-2 text-2xl font-semibold tracking-tight text-white outline-none focus:border-indigo-500/50"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onBlur={() => persistTitle(title)}
      />
      <motion.div
        layout
        className="glass overflow-hidden rounded-2xl"
      >
        <div className="flex flex-wrap gap-1 border-b border-white/[0.06] bg-white/[0.03] px-2 py-1.5">
          {(
            [
              { label: "Bold", run: () => editor.chain().focus().toggleBold().run(), icon: "B" },
              { label: "H2", run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), icon: "H2" },
              {
                label: "List",
                run: () => editor.chain().focus().toggleBulletList().run(),
                icon: "•",
              },
            ] as const
          ).map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={b.run}
              className={clsx(
                "rounded-lg px-2 py-1 text-xs font-medium text-white/70 transition hover:bg-white/10",
                "hover:text-white"
              )}
            >
              {b.icon}
            </button>
          ))}
        </div>
        <EditorContent editor={editor} />
      </motion.div>
      <AnimatePresence>
        {typers.length ? (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="px-1 text-xs text-indigo-300/90"
          >
            {typers.join(", ")} {typers.length === 1 ? "is" : "are"} typing…
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
