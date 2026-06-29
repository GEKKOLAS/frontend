"use client";

import { use, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Rocket, XCircle } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useApiToken } from "@/hooks/use-api-token";
import { useDroneTracking } from "@/hooks/use-drone-tracking";
import type { DeliveryView, OrderView, TrackPointView } from "@/types/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DeliveryStatusBadge,
  OrderStatusBadge,
} from "@/components/ui/status-badge";
import { TrackingMap } from "@/components/map/tracking-map";
import { TelemetryHud } from "@/components/map/telemetry-hud";

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const getToken = useApiToken();

  const [order, setOrder] = useState<OrderView | null>(null);
  const [delivery, setDelivery] = useState<DeliveryView | null>(null);
  const [seed, setSeed] = useState<TrackPointView[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  const load = useCallback(async () => {
    try {
      const o = await api.orders.get(id, getToken);
      setOrder(o);
      if (o.deliveryId) {
        const [d, track] = await Promise.all([
          api.deliveries.get(o.deliveryId, getToken).catch(() => null),
          api.deliveries.track(o.deliveryId, getToken).catch(() => undefined),
        ]);
        setDelivery(d);
        if (track?.points) setSeed(track.points);
      }
    } catch {
      toast.error("Couldn't load order");
    } finally {
      setLoading(false);
    }
  }, [id, getToken]);

  useEffect(() => {
    load();
  }, [load]);

  // Live telemetry — active once a delivery exists.
  const { latest, trail, state } = useDroneTracking(
    delivery?.id ?? null,
    seed,
  );

  async function confirm() {
    setActing(true);
    try {
      const updated = await api.orders.confirm(id, getToken);
      setOrder(updated);
      toast.success("Order confirmed", {
        description: "Delivery requested from dispatch.",
      });
      // Best-effort auto-assign: reserve the nearest available drone so the
      // flight can begin. If none is free, the delivery stays PENDING and the
      // user can retry once the fleet has capacity.
      if (updated.deliveryId) {
        try {
          await api.deliveries.autoAssign(updated.deliveryId, getToken);
          toast.success("Drone assigned", {
            description: "Nearest available aircraft reserved.",
          });
        } catch (e) {
          toast.warning("Awaiting a drone", {
            description:
              e instanceof ApiError
                ? e.detail
                : "No aircraft free right now.",
          });
        }
      }
      await load();
    } catch (e) {
      toast.error("Couldn't confirm", {
        description: e instanceof ApiError ? e.detail : undefined,
      });
    } finally {
      setActing(false);
    }
  }

  async function cancel() {
    setActing(true);
    try {
      const updated = await api.orders.cancel(id, getToken);
      setOrder(updated);
      toast.success("Order cancelled");
    } catch (e) {
      toast.error("Couldn't cancel", {
        description: e instanceof ApiError ? e.detail : undefined,
      });
    } finally {
      setActing(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-8">
        <p className="text-sm text-muted-foreground">Order not found.</p>
        <Button asChild variant="ghost" size="sm" className="mt-3">
          <Link href="/orders">
            <ArrowLeft /> Back to orders
          </Link>
        </Button>
      </div>
    );
  }

  const showMap = !!delivery;

  return (
    <div className="mx-auto max-w-5xl px-5 py-6">
      <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2">
        <Link href="/orders">
          <ArrowLeft /> Orders
        </Link>
      </Button>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              {order.dropoffLine}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {order.id}
          </p>
        </div>

        <div className="flex gap-2">
          {order.status === "DRAFT" && (
            <Button onClick={confirm} disabled={acting}>
              {acting ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Rocket />
              )}
              Confirm & dispatch
            </Button>
          )}
          {(order.status === "DRAFT" || order.status === "CONFIRMED") && (
            <Button variant="outline" onClick={cancel} disabled={acting}>
              <XCircle /> Cancel
            </Button>
          )}
        </div>
      </div>

      {/* Live map — the signature view */}
      {showMap && (
        <Card className="relative mb-6 overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              Live tracking
            </span>
            {delivery && <DeliveryStatusBadge status={delivery.status} />}
          </div>
          <div className="relative">
            <TrackingMap
              trail={trail}
              latest={latest}
              pickup={
                delivery
                  ? { lat: delivery.pickupLat, lng: delivery.pickupLng }
                  : undefined
              }
              dropoff={
                delivery
                  ? { lat: delivery.dropoffLat, lng: delivery.dropoffLng }
                  : undefined
              }
            />
            <TelemetryHud point={latest} state={state} />
          </div>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        {/* Items */}
        <Card className="md:col-span-2">
          <div className="border-b border-border px-5 py-3">
            <h2 className="text-sm font-semibold">Items</h2>
          </div>
          <div className="divide-y divide-border">
            {order.lines.map((l, i) => (
              <div
                key={i}
                className="flex items-center justify-between px-5 py-3"
              >
                <div>
                  <div className="text-sm">{l.description}</div>
                  <div className="font-mono text-xs text-muted-foreground">
                    {l.quantity} × {l.unitPrice} · {l.lineWeightKg} kg
                  </div>
                </div>
                <div className="font-mono text-sm tabular">{l.lineTotal}</div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-border px-5 py-3">
            <span className="text-sm text-muted-foreground">Total</span>
            <span className="font-mono text-sm font-semibold tabular">
              {order.total}
            </span>
          </div>
        </Card>

        {/* Route + delivery facts */}
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold">Route</h2>
          <Field label="Pickup" value={order.pickupLine} />
          <Field label="Dropoff" value={order.dropoffLine} />
          <Field label="Weight" value={`${order.totalWeightKg} kg`} mono />
          {delivery?.estimatedDistanceKm != null && (
            <Field
              label="Distance"
              value={`${delivery.estimatedDistanceKm.toFixed(1)} km`}
              mono
            />
          )}
          {delivery?.estimatedDurationMinutes != null && (
            <Field
              label="ETA"
              value={`${delivery.estimatedDurationMinutes} min`}
              mono
            />
          )}
          {delivery?.assignedDroneId && (
            <Field
              label="Drone"
              value={delivery.assignedDroneId.slice(0, 8)}
              mono
            />
          )}
        </Card>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <span className={`text-sm ${mono ? "font-mono tabular" : ""}`}>
        {value}
      </span>
    </div>
  );
}
