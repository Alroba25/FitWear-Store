import { io, type Socket } from "socket.io-client";
import { API_BASE_URL } from "@/constants/api";

export interface ManagedSocketLike {
  connected: boolean;
  on: (event: string, listener: (...args: unknown[]) => void) => unknown;
  off: (event: string, listener?: (...args: unknown[]) => void) => unknown;
  disconnect: () => unknown;
}

export type SocketFactory = (url: string) => ManagedSocketLike;

export interface SocketStatusSnapshot {
  isConnected: boolean;
  connectionError: string | null;
  activeUserId: string | null;
}

/**
 * Default Socket.IO client factory using HttpOnly cookies (`withCredentials: true`).
 * Never reads, stores, or transmits JWT tokens manually.
 */
export function createAuthenticatedSocket(url: string = API_BASE_URL): Socket {
  return io(url, {
    withCredentials: true,
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
    autoConnect: true,
  });
}

type EventHandler = (...args: unknown[]) => void;

/**
 * Centralized, user-scoped Socket.IO connection manager.
 * - Connects ONLY when an authenticated `userId` is supplied.
 * - Disconnects cleanly on logout (`userId = null`) or account switch.
 * - Prevents duplicate connections and duplicate event listeners.
 * - Notifies subscribers on reconnect so missed REST notifications can be recovered.
 */
export class SocketManager {
  private socket: ManagedSocketLike | null = null;
  private activeUserId: string | null = null;
  private isConnected = false;
  private connectionError: string | null = null;
  private hasConnectedOnceForUser = false;

  private readonly url: string;
  private readonly factory: SocketFactory;
  private readonly eventListeners = new Map<string, Set<EventHandler>>();
  private readonly statusListeners = new Set<(status: SocketStatusSnapshot) => void>();
  private readonly reconnectListeners = new Set<() => void>();

  private boundOnConnect: (() => void) | null = null;
  private boundOnDisconnect: (() => void) | null = null;
  private boundOnConnectError: ((err: unknown) => void) | null = null;

  constructor(options?: { url?: string; factory?: SocketFactory }) {
    this.url = options?.url ?? API_BASE_URL;
    this.factory = options?.factory ?? createAuthenticatedSocket;
  }

  getStatus(): SocketStatusSnapshot {
    return {
      isConnected: this.isConnected,
      connectionError: this.connectionError,
      activeUserId: this.activeUserId,
    };
  }

  private emitStatus(): void {
    const snapshot = this.getStatus();
    for (const listener of this.statusListeners) {
      listener(snapshot);
    }
  }

  onStatusChange(listener: (status: SocketStatusSnapshot) => void): () => void {
    this.statusListeners.add(listener);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  onReconnect(listener: () => void): () => void {
    this.reconnectListeners.add(listener);
    return () => {
      this.reconnectListeners.delete(listener);
    };
  }

  /**
   * Subscribes to a server-emitted event. Deduplicates by handler reference and
   * automatically attaches/detaches across reconnects and user switches.
   */
  subscribe<T = unknown>(
    event: string,
    handler: (payload: T) => void,
  ): () => void {
    const wrapped = handler as EventHandler;
    let set = this.eventListeners.get(event);
    if (!set) {
      set = new Set<EventHandler>();
      this.eventListeners.set(event, set);
    }

    if (!set.has(wrapped)) {
      set.add(wrapped);
      if (this.socket) {
        this.socket.on(event, wrapped);
      }
    }

    return () => {
      const currentSet = this.eventListeners.get(event);
      if (!currentSet) return;
      currentSet.delete(wrapped);
      if (this.socket) {
        this.socket.off(event, wrapped);
      }
      if (currentSet.size === 0) {
        this.eventListeners.delete(event);
      }
    };
  }

  /**
   * Synchronizes the socket lifecycle with the current authenticated user.
   * - `null`: disconnects and clears active socket (guests / logged out).
   * - Same `userId`: no-op (prevents duplicate connections).
   * - New `userId`: tears down any previous connection and opens a fresh one.
   */
  syncUser(userId: string | null): void {
    const normalizedId = userId && userId.trim() ? userId.trim() : null;

    if (normalizedId === this.activeUserId) {
      if (normalizedId && !this.socket) {
        this.connectForUser(normalizedId);
      }
      return;
    }

    this.disconnect();

    if (normalizedId) {
      this.connectForUser(normalizedId);
    }
  }

  private connectForUser(userId: string): void {
    this.activeUserId = userId;
    this.hasConnectedOnceForUser = false;
    this.connectionError = null;
    this.isConnected = false;

    const sock = this.factory(this.url);
    this.socket = sock;

    this.boundOnConnect = () => {
      const isReconnect = this.hasConnectedOnceForUser;
      this.hasConnectedOnceForUser = true;
      this.isConnected = true;
      this.connectionError = null;
      this.emitStatus();

      if (isReconnect) {
        for (const listener of this.reconnectListeners) {
          listener();
        }
      }
    };

    this.boundOnDisconnect = () => {
      this.isConnected = false;
      this.emitStatus();
    };

    this.boundOnConnectError = (err: unknown) => {
      this.isConnected = false;
      this.connectionError =
        err instanceof Error && err.message
          ? err.message
          : "Real-time notification connection interrupted.";
      this.emitStatus();
    };

    sock.on("connect", this.boundOnConnect);
    sock.on("disconnect", this.boundOnDisconnect);
    sock.on("connect_error", this.boundOnConnectError);

    // Attach all currently registered application event listeners without duplicates
    for (const [event, handlers] of this.eventListeners.entries()) {
      for (const handler of handlers) {
        sock.on(event, handler);
      }
    }

    if (sock.connected) {
      this.boundOnConnect();
    } else {
      this.emitStatus();
    }
  }

  disconnect(): void {
    if (this.socket) {
      if (this.boundOnConnect) this.socket.off("connect", this.boundOnConnect);
      if (this.boundOnDisconnect) this.socket.off("disconnect", this.boundOnDisconnect);
      if (this.boundOnConnectError) {
        this.socket.off("connect_error", this.boundOnConnectError);
      }

      for (const [event, handlers] of this.eventListeners.entries()) {
        for (const handler of handlers) {
          this.socket.off(event, handler);
        }
      }

      this.socket.disconnect();
      this.socket = null;
    }

    this.boundOnConnect = null;
    this.boundOnDisconnect = null;
    this.boundOnConnectError = null;
    this.activeUserId = null;
    this.hasConnectedOnceForUser = false;
    this.isConnected = false;
    this.connectionError = null;
    this.emitStatus();
  }
}
