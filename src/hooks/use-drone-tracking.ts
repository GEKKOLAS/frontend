"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Client, type IMessage } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import type { TrackPointView } from "@/types/api";

const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:8080/ws";

type ConnectionState = "connecting" | "live" | "closed";

interface UseDroneTracking {
  latest: TrackPointView | null;
  trail: TrackPointView[];
  state: ConnectionState;
}

/**
 * Subscribes to /topic/delivery/{deliveryId} and streams live track points.
 * Seeds the trail with any history passed in (from the REST endpoint) so the
 * path is drawn immediately, then appends live samples as they arrive.
 *
 * Uses SockJS to match the backend's withSockJS() STOMP endpoint.
 */
export function useDroneTracking(
  deliveryId: string | null,
  seed: TrackPointView[] = [],
): UseDroneTracking {
  const [latest, setLatest] = useState<TrackPointView | null>(
    seed.length ? seed[seed.length - 1] : null,
  );
  const [trail, setTrail] = useState<TrackPointView[]>(seed);
  const [state, setState] = useState<ConnectionState>("connecting");
  const clientRef = useRef<Client | null>(null);

  const onMessage = useCallback((msg: IMessage) => {
    const point = JSON.parse(msg.body) as TrackPointView;
    setLatest(point);
    setTrail((prev) => [...prev, point]);
  }, []);

  useEffect(() => {
    if (!deliveryId) return;

    const client = new Client({
      // SockJS factory — the backend exposes /ws with withSockJS().
      // SockJS isn't a native WebSocket; stompjs accepts it via its
      // IStompSocket interface, so cast through unknown.
      webSocketFactory: () =>
        new SockJS(WS_URL) as unknown as WebSocket,
      reconnectDelay: 3000,
      onConnect: () => {
        setState("live");
        client.subscribe(`/topic/delivery/${deliveryId}`, onMessage);
      },
      onWebSocketClose: () => setState("closed"),
      onDisconnect: () => setState("closed"),
    });

    client.activate();
    clientRef.current = client;

    return () => {
      void client.deactivate();
      clientRef.current = null;
    };
  }, [deliveryId, onMessage]);

  return { latest, trail, state };
}
