"use client";

import { useAuth } from "@clerk/nextjs";
import { useCallback } from "react";
import type { TokenGetter } from "@/lib/api";

/**
 * Returns a stable getToken function bound to the current Clerk session, for
 * passing into the api client. Components call e.g.
 *   const getToken = useApiToken();
 *   await api.orders.list(getToken);
 */
export function useApiToken(): TokenGetter {
  const { getToken } = useAuth();
  return useCallback(() => getToken(), [getToken]);
}
