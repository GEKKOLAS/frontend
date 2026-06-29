import type { ComponentProps } from "react";
import { Badge } from "@/components/ui/badge";
import type { DeliveryStatus, DroneStatus, OrderStatus } from "@/types/api";

type Variant = ComponentProps<typeof Badge>["variant"];

const orderVariant: Record<OrderStatus, Variant> = {
  DRAFT: "muted",
  CONFIRMED: "default",
  DISPATCHED: "signal",
  COMPLETED: "secondary",
  CANCELLED: "destructive",
};

const deliveryVariant: Record<DeliveryStatus, Variant> = {
  PENDING: "muted",
  ASSIGNED: "default",
  IN_FLIGHT: "signal",
  DELIVERED: "secondary",
  CANCELLED: "destructive",
};

const droneVariant: Record<DroneStatus, Variant> = {
  IDLE: "secondary",
  RESERVED: "default",
  IN_FLIGHT: "signal",
  CHARGING: "caution",
  MAINTENANCE: "destructive",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge variant={orderVariant[status]} className="font-mono">
      {status.toLowerCase()}
    </Badge>
  );
}

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  return (
    <Badge variant={deliveryVariant[status]} className="font-mono">
      {status.replace("_", " ").toLowerCase()}
    </Badge>
  );
}

export function DroneStatusBadge({ status }: { status: DroneStatus }) {
  return (
    <Badge variant={droneVariant[status]} className="font-mono">
      {status.replace("_", " ").toLowerCase()}
    </Badge>
  );
}
