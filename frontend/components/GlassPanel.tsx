"use client";

import { motion } from "framer-motion";
import clsx from "clsx";

export function GlassPanel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className={clsx("glass rounded-2xl", className)}
    >
      {children}
    </motion.div>
  );
}
