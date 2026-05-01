"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ShortcutCategory {
  name: string;
  shortcuts: {
    keys: string[];
    description: string;
  }[];
}

const shortcuts: ShortcutCategory[] = [
  {
    name: "Navigation",
    shortcuts: [
      { keys: ["⌘", "K"], description: "Open command palette" },
      { keys: ["G", "then", "O"], description: "Go to Overview" },
      { keys: ["G", "then", "D"], description: "Go to Documents" },
      { keys: ["G", "then", "T"], description: "Go to Tasks" },
      { keys: ["G", "then", "C"], description: "Go to Chat" },
      { keys: ["?"], description: "Show keyboard shortcuts" },
    ],
  },
  {
    name: "Actions",
    shortcuts: [
      { keys: ["⌘", "N"], description: "New document" },
      { keys: ["⌘", "/"], description: "Focus search" },
      { keys: ["Esc"], description: "Close modal / Cancel" },
      { keys: ["⌘", "Enter"], description: "Submit / Save" },
    ],
  },
  {
    name: "Command Palette",
    shortcuts: [
      { keys: ["↑", "↓"], description: "Navigate results" },
      { keys: ["↵"], description: "Select item" },
      { keys: ["Esc"], description: "Close palette" },
    ],
  },
];

export function KeyboardShortcuts() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "?" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const target = e.target as HTMLElement;
        if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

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
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-white/10 bg-[#0d0f18]/98 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] p-4">
              <h2 className="text-sm font-semibold text-white/90">Keyboard Shortcuts</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-white/10 px-2 py-1 text-xs text-white/60 hover:bg-white/5"
              >
                Esc
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto p-4">
              <div className="space-y-6">
                {shortcuts.map((category) => (
                  <div key={category.name}>
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/30">
                      {category.name}
                    </h3>
                    <div className="space-y-2">
                      {category.shortcuts.map((shortcut, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-4"
                        >
                          <span className="text-sm text-white/70">
                            {shortcut.description}
                          </span>
                          <div className="flex items-center gap-1">
                            {shortcut.keys.map((key, keyIdx) => (
                              <span key={keyIdx}>
                                {key === "then" ? (
                                  <span className="mx-1 text-white/30">then</span>
                                ) : (
                                  <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-xs text-white/60">
                                    {key}
                                  </kbd>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-white/[0.06] p-3 text-center">
              <p className="text-xs text-white/30">
                Press <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5">?</kbd> anytime to show this help
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
