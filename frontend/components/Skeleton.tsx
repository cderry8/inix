import clsx from "clsx";

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx("shimmer rounded-lg bg-white/5", className)} />;
}
