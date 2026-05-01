import type { User } from "@/types";

export function normalizeUser(raw: Record<string, unknown>): User {
  const id = String(raw._id ?? raw.id ?? "");
  return {
    _id: id,
    name: String(raw.name ?? ""),
    email: String(raw.email ?? ""),
    role: String(raw.role ?? "member"),
    workspaceId: (raw.workspaceId as string) ?? null,
    currentWorkspace: (raw.currentWorkspace as string) ?? null,
    avatar: (raw.avatar as string) ?? "",
  };
}
