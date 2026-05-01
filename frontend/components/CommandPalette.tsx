"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import type { Workspace, Doc, Task, Channel } from "@/types";

interface CommandItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
  action: () => void;
  shortcut?: string;
}

export function CommandPalette({ workspaceId }: { workspaceId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);

  // Fetch data for commands
  useEffect(() => {
    if (!open) return;
    
    const fetchData = async () => {
      const [wsRes, docsRes, tasksRes, channelsRes] = await Promise.all([
        api<Workspace[]>("/workspaces"),
        api<Doc[]>(`/documents?workspaceId=${encodeURIComponent(workspaceId)}&folder=null`),
        api<Task[]>(`/tasks?workspaceId=${encodeURIComponent(workspaceId)}`),
        api<Channel[]>(`/messages/channels?workspaceId=${encodeURIComponent(workspaceId)}`),
      ]);
      
      if (wsRes.ok && wsRes.data) setWorkspaces(wsRes.data);
      if (docsRes.ok && docsRes.data) setDocs(docsRes.data);
      if (tasksRes.ok && tasksRes.data) setTasks(tasksRes.data);
      if (channelsRes.ok && channelsRes.data) setChannels(channelsRes.data);
    };
    
    fetchData();
  }, [open, workspaceId]);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const navigate = useCallback((path: string) => {
    router.push(path);
    setOpen(false);
    setQuery("");
  }, [router]);

  // Build command list
  const commands: CommandItem[] = [
    // Navigation commands
    {
      id: "nav-overview",
      title: "Go to Overview",
      subtitle: "View workspace activity",
      icon: "◎",
      action: () => navigate(`/w/${workspaceId}`),
      shortcut: "G O",
    },
    {
      id: "nav-documents",
      title: "Go to Documents",
      subtitle: "Browse and edit documents",
      icon: "▤",
      action: () => navigate(`/w/${workspaceId}/documents`),
      shortcut: "G D",
    },
    {
      id: "nav-tasks",
      title: "Go to Tasks",
      subtitle: "View task board",
      icon: "▦",
      action: () => navigate(`/w/${workspaceId}/tasks`),
      shortcut: "G T",
    },
    {
      id: "nav-chat",
      title: "Go to Chat",
      subtitle: "Open team chat",
      icon: "💬",
      action: () => navigate(`/w/${workspaceId}/chat`),
      shortcut: "G C",
    },
    // Action commands
    {
      id: "new-doc",
      title: "New Document",
      subtitle: "Create a new document",
      icon: "+",
      action: async () => {
        const r = await api<Doc>("/documents", {
          method: "POST",
          body: JSON.stringify({
            workspaceId,
            title: "Untitled",
            content: "<p></p>",
            folder: null,
          }),
        });
        if (r.ok && r.data) {
          navigate(`/w/${workspaceId}/documents/${r.data._id}`);
        }
      },
      shortcut: "⌘ N",
    },
    {
      id: "new-task",
      title: "New Task",
      subtitle: "Add a task to the board",
      icon: "+",
      action: () => navigate(`/w/${workspaceId}/tasks`),
    },
    // Settings
    {
      id: "settings",
      title: "Settings",
      subtitle: "User and workspace settings",
      icon: "⚙",
      action: () => navigate("/settings"),
    },
    {
      id: "notifications",
      title: "Notifications",
      subtitle: "View all notifications",
      icon: "🔔",
      action: () => navigate("/notifications"),
    },
  ];

  // Add dynamic commands from fetched data
  const dynamicCommands: CommandItem[] = [
    ...docs.map((d) => ({
      id: `doc-${d._id}`,
      title: d.title,
      subtitle: "Document",
      icon: "▤",
      action: () => navigate(`/w/${workspaceId}/documents/${d._id}`),
    })),
    ...tasks.map((t) => ({
      id: `task-${t._id}`,
      title: t.title,
      subtitle: `Task · ${t.status}`,
      icon: "▦",
      action: () => navigate(`/w/${workspaceId}/tasks`),
    })),
    ...channels.map((c) => ({
      id: `channel-${c._id}`,
      title: `#${c.name}`,
      subtitle: "Channel",
      icon: "💬",
      action: () => navigate(`/w/${workspaceId}/chat`),
    })),
    ...workspaces
      .filter((w) => w._id !== workspaceId)
      .map((w) => ({
        id: `ws-${w._id}`,
        title: `Switch to ${w.name}`,
        subtitle: "Workspace",
        icon: "◎",
        action: async () => {
          await api("/workspaces/switch", {
            method: "POST",
            body: JSON.stringify({ workspaceId: w._id }),
          });
          window.location.href = `/w/${w._id}`;
        },
      })),
  ];

  const allCommands = [...commands, ...dynamicCommands];

  // Filter by query
  const filtered = query.trim()
    ? allCommands.filter(
        (c) =>
          c.title.toLowerCase().includes(query.toLowerCase()) ||
          c.subtitle?.toLowerCase().includes(query.toLowerCase())
      )
    : allCommands.slice(0, 12);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!open) return;
      
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((i) => (i + 1) % filtered.length);
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((i) => (i - 1 + filtered.length) % filtered.length);
          break;
        case "Enter":
          e.preventDefault();
          if (filtered[selectedIndex]) {
            filtered[selectedIndex].action();
          }
          break;
      }
    };
    
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, filtered, selectedIndex]);

  // Reset selection when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -20 }}
            className="fixed left-1/2 top-24 z-50 w-full max-w-lg -translate-x-1/2 overflow-hidden rounded-2xl border border-white/10 bg-[#0d0f18]/98 shadow-2xl backdrop-blur-xl"
          >
            <div className="border-b border-white/[0.06] p-3">
              <div className="flex items-center gap-3 px-2">
                <span className="text-lg text-white/40">⌘</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search commands, docs, tasks..."
                  className="flex-1 bg-transparent text-sm text-white/90 outline-none placeholder:text-white/40"
                  autoFocus
                />
                <span className="rounded border border-white/10 px-2 py-0.5 text-[10px] text-white/40">
                  ESC
                </span>
              </div>
            </div>
            <div className="max-h-96 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="px-3 py-4 text-center text-sm text-white/40">
                  No results found
                </p>
              ) : (
                <div className="space-y-0.5">
                  {filtered.map((cmd, idx) => (
                    <button
                      key={cmd.id}
                      type="button"
                      onClick={cmd.action}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        idx === selectedIndex
                          ? "bg-indigo-500/20 text-white"
                          : "hover:bg-white/5 text-white/80"
                      }`}
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-sm">
                        {cmd.icon}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium">{cmd.title}</p>
                        {cmd.subtitle && (
                          <p className="truncate text-xs text-white/40">{cmd.subtitle}</p>
                        )}
                      </div>
                      {cmd.shortcut && (
                        <span className="rounded border border-white/10 px-2 py-0.5 text-[10px] text-white/40">
                          {cmd.shortcut}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="border-t border-white/[0.06] px-4 py-2 text-[10px] text-white/30 flex justify-between">
              <span>↑↓ Navigate</span>
              <span>↵ Select</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
