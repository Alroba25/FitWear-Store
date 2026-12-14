"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { SocketManager, type SocketStatusSnapshot } from "@/lib/socket-client";

export interface SocketContextValue {
  isConnected: boolean;
  connectionError: string | null;
  subscribe: <T = unknown>(
    event: string,
    handler: (payload: T) => void,
  ) => () => void;
  onReconnect: (listener: () => void) => () => void;
}

const SocketContext = createContext<SocketContextValue | null>(null);

export function SocketProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isInitialized } = useAuth();
  const [manager] = useState(() => new SocketManager());

  const [status, setStatus] = useState<SocketStatusSnapshot>({
    isConnected: false,
    connectionError: null,
    activeUserId: null,
  });

  useEffect(() => {
    const unsubscribeStatus = manager.onStatusChange((next) => {
      setStatus(next);
    });

    return () => {
      unsubscribeStatus();
      manager.disconnect();
    };
  }, [manager]);

  useEffect(() => {
    if (!isInitialized) return;

    const targetUserId = isAuthenticated && user?.id ? user.id : null;
    manager.syncUser(targetUserId);
  }, [isAuthenticated, isInitialized, user?.id, manager]);

  const subscribe = useCallback(
    <T = unknown,>(event: string, handler: (payload: T) => void) => {
      return manager.subscribe<T>(event, handler);
    },
    [manager],
  );

  const onReconnect = useCallback(
    (listener: () => void) => {
      return manager.onReconnect(listener);
    },
    [manager],
  );

  const value = useMemo<SocketContextValue>(
    () => ({
      isConnected: status.isConnected,
      connectionError: status.connectionError,
      subscribe,
      onReconnect,
    }),
    [status.isConnected, status.connectionError, subscribe, onReconnect],
  );

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}

export function useSocket(): SocketContextValue {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
}
