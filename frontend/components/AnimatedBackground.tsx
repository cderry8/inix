"use client";

import { motion } from "framer-motion";

export function AnimatedBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden gradient-bg">
      <motion.div
        className="absolute -top-32 left-1/4 h-[420px] w-[420px] rounded-full bg-indigo-600/20 blur-[100px]"
        animate={{ x: [0, 40, 0], y: [0, 20, 0], opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-20 right-0 h-[380px] w-[380px] rounded-full bg-violet-600/20 blur-[110px]"
        animate={{ x: [0, -30, 0], y: [0, 40, 0], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-0 left-1/3 h-[300px] w-[500px] rounded-full bg-blue-500/15 blur-[90px]"
        animate={{ scale: [1, 1.06, 1], opacity: [0.25, 0.4, 0.25] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}
