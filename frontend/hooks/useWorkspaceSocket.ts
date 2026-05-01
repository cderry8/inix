"use client";

import { useEffect } from "react";
import { useSocketIO } from "@/contexts/SocketContext";

export function useWorkspaceSocket(workspaceId: string | null) {
  const socket = useSocketIO();

  useEffect(() => {
    if (!socket || !workspaceId) return;
    socket.emit("join_workspace", { workspaceId });
    return () => {
      socket.emit("leave_workspace", { workspaceId });
    };
  }, [socket, workspaceId]);
}
