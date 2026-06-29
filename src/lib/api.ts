// Thin fetch wrapper for the backend API. Every request carries the Clerk JWT
// as a Bearer token. Components call these through hooks that supply a
// getToken() function from Clerk's useAuth().

import type {
  DeliveryView,
  DroneView,
  FlightTrackView,
  OrderView,
  PlaceOrderInput,
} from "@/types/api";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export type TokenGetter = () => Promise<string | null>;

class ApiError extends Error {
  constructor(
    public status: number,
    public detail: string,
  ) {
    super(detail);
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  getToken: TokenGetter,
  init?: RequestInit,
): Promise<T> {
  const token = await getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    // The backend returns RFC-7807 ProblemDetail; surface its message.
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail ?? body.message ?? detail;
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(res.status, detail);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  // --- Orders (customer-facing) ---
  orders: {
    list: (t: TokenGetter) => request<OrderView[]>("/api/orders", t),
    get: (id: string, t: TokenGetter) =>
      request<OrderView>(`/api/orders/${id}`, t),
    place: (input: PlaceOrderInput, t: TokenGetter) =>
      request<OrderView>("/api/orders", t, {
        method: "POST",
        body: JSON.stringify(input),
      }),
    confirm: (id: string, t: TokenGetter) =>
      request<OrderView>(`/api/orders/${id}/confirm`, t, { method: "POST" }),
    cancel: (id: string, t: TokenGetter) =>
      request<OrderView>(`/api/orders/${id}/cancel`, t, { method: "POST" }),
  },

  // --- Deliveries (ops) ---
  deliveries: {
    list: (t: TokenGetter) =>
      request<DeliveryView[]>("/api/deliveries", t),
    get: (id: string, t: TokenGetter) =>
      request<DeliveryView>(`/api/deliveries/${id}`, t),
    autoAssign: (id: string, t: TokenGetter) =>
      request<DeliveryView>(`/api/deliveries/${id}/auto-assign`, t, {
        method: "POST",
      }),
    changeStatus: (id: string, targetStatus: string, t: TokenGetter) =>
      request<DeliveryView>(`/api/deliveries/${id}/status`, t, {
        method: "POST",
        body: JSON.stringify({ targetStatus }),
      }),
    track: (id: string, t: TokenGetter) =>
      request<FlightTrackView | undefined>(
        `/api/deliveries/${id}/telemetry`,
        t,
      ),
  },

  // --- Fleet (ops) ---
  drones: {
    list: (t: TokenGetter, availableOnly = false) =>
      request<DroneView[]>(
        `/api/drones${availableOnly ? "?available=true" : ""}`,
        t,
      ),
    register: (
      input: { model: string; baseLat: number; baseLng: number },
      t: TokenGetter,
    ) =>
      request<DroneView>("/api/drones", t, {
        method: "POST",
        body: JSON.stringify(input),
      }),
  },
};

export { ApiError };
