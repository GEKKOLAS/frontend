"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, PlaneTakeoff, Radio, TrendingUp } from "lucide-react";
import { api } from "@/lib/api";
import { useApiToken } from "@/hooks/use-api-token";
import type { DroneView, OrderView } from "@/types/api";
import { Card } from "@/components/ui/card";
import { OrderStatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const getToken = useApiToken();
  const [orders, setOrders] = useState<OrderView[]>([]);
  const [drones, setDrones] = useState<DroneView[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.orders.list(getToken).catch(() => []),
      api.drones.list(getToken).catch(() => []),
    ])
      .then(([o, d]) => {
        setOrders(o);
        setDrones(d);
      })
      .finally(() => setLoading(false));
  }, [getToken]);

  const inFlight = orders.filter((o) => o.status === "DISPATCHED").length;
  const available = drones.filter((d) => d.availableForDispatch).length;

  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="text-sm text-muted-foreground">
          Operations at a glance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          icon={Package}
          label="Total orders"
          value={loading ? "—" : String(orders.length)}
        />
        <Stat
          icon={Radio}
          label="In flight"
          value={loading ? "—" : String(inFlight)}
          accent
        />
        <Stat
          icon={PlaneTakeoff}
          label="Drones ready"
          value={loading ? "—" : String(available)}
        />
        <Stat
          icon={TrendingUp}
          label="Fleet size"
          value={loading ? "—" : String(drones.length)}
        />
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Recent orders
        </h2>
        <Button asChild variant="ghost" size="sm">
          <Link href="/orders">View all</Link>
        </Button>
      </div>

      <Card className="mt-3 divide-y divide-border">
        {loading ? (
          <div className="p-6 text-sm text-muted-foreground">Loading…</div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No orders yet. Place your first delivery.
            </p>
            <Button asChild className="mt-4" size="sm">
              <Link href="/orders">New order</Link>
            </Button>
          </div>
        ) : (
          orders.slice(0, 6).map((o) => (
            <Link
              key={o.id}
              href={`/orders/${o.id}`}
              className="flex items-center justify-between px-5 py-3.5 transition-colors hover:bg-accent/50"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">
                  {o.dropoffLine}
                </div>
                <div className="font-mono text-xs text-muted-foreground">
                  {o.id.slice(0, 8)} · {o.total}
                </div>
              </div>
              <OrderStatusBadge status={o.status} />
            </Link>
          ))
        )}
      </Card>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <Card className="p-5">
      <Icon
        className={`h-4 w-4 ${accent ? "text-signal" : "text-muted-foreground"}`}
      />
      <div className="mt-3 font-mono text-3xl font-semibold tabular">
        {value}
      </div>
      <div className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
    </Card>
  );
}
