"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { io, Socket } from "socket.io-client";
import { API_URL } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";

const Ctx = createContext<Socket | null>(null);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.accessToken);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!token) {
      setSocket((prev) => {
        prev?.removeAllListeners();
        prev?.close();
        return null;
      });
      return;
    }
    const s = io(API_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
    });
    setSocket(s);
    return () => {
      s.removeAllListeners();
      s.close();
    };
  }, [token]);

  const value = useMemo(() => socket, [socket]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSocketIO() {
  return useContext(Ctx);
}
