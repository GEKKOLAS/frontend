"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ChevronRight } from "lucide-react";
import { api } from "@/lib/api";
import { useApiToken } from "@/hooks/use-api-token";
import type { OrderView } from "@/types/api";
import { Card } from "@/components/ui/card";
import { OrderStatusBadge } from "@/components/ui/status-badge";
import { NewOrderDialog } from "@/components/orders/new-order-dialog";

export default function OrdersPage() {
  const getToken = useApiToken();
  const [orders, setOrders] = useState<OrderView[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.orders
      .list(getToken)
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [getToken]);

  return (
    <div className="mx-auto max-w-4xl px-5 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
          <p className="text-sm text-muted-foreground">
            Your deliveries, draft to delivered.
          </p>
        </div>
        <NewOrderDialog
          onCreated={(o) => setOrders((prev) => [o, ...prev])}
        />
      </div>

      {loading ? (
        <Card className="p-6 text-sm text-muted-foreground">Loading…</Card>
      ) : orders.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <Package className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium">No orders yet</p>
            <p className="text-sm text-muted-foreground">
              Place a delivery to see it here.
            </p>
          </div>
        </Card>
      ) : (
        <Card className="divide-y divide-border">
          {orders.map((o) => (
            <Link
              key={o.id}
              href={`/orders/${o.id}`}
              className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-accent/50"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium">
                    {o.dropoffLine}
                  </span>
                  <OrderStatusBadge status={o.status} />
                </div>
                <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                  {o.id.slice(0, 8)} · {o.lines.length} item
                  {o.lines.length !== 1 ? "s" : ""} · {o.total}
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
          ))}
        </Card>
      )}
    </div>
  );
}
