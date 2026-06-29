// Mirrors the backend response DTOs. Kept in one place so the API client and
// components share a single source of truth.

export type OrderStatus =
  | "DRAFT"
  | "CONFIRMED"
  | "DISPATCHED"
  | "COMPLETED"
  | "CANCELLED";

export interface OrderLineView {
  description: string;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
  lineWeightKg: number;
}

export interface OrderView {
  id: string;
  customerId: string;
  status: OrderStatus;
  pickupLine: string;
  dropoffLine: string;
  lines: OrderLineView[];
  total: string;
  totalWeightKg: number;
  deliveryId: string | null;
}

export type DeliveryStatus =
  | "PENDING"
  | "ASSIGNED"
  | "IN_FLIGHT"
  | "DELIVERED"
  | "CANCELLED";

export interface DeliveryView {
  id: string;
  orderReference: string;
  pickupLat: number;
  pickupLng: number;
  dropoffLat: number;
  dropoffLng: number;
  status: DeliveryStatus;
  assignedDroneId: string | null;
  estimatedDistanceKm: number | null;
  estimatedDurationMinutes: number | null;
}

export type DroneStatus =
  | "IDLE"
  | "RESERVED"
  | "IN_FLIGHT"
  | "CHARGING"
  | "MAINTENANCE";

export interface DroneView {
  id: string;
  model: string;
  status: DroneStatus;
  batteryPercentage: number;
  batteryLow: boolean;
  lat: number;
  lng: number;
  availableForDispatch: boolean;
}

// Live telemetry sample pushed over the websocket.
export interface TrackPointView {
  deliveryId: string;
  droneId: string;
  lat: number;
  lng: number;
  altitudeMeters: number;
  headingDegrees: number;
  speedKmh: number;
  recordedAt: string;
}

export interface FlightTrackView {
  deliveryId: string;
  pointCount: number;
  points: TrackPointView[];
}

// Request payloads
export interface LineItemInput {
  description: string;
  quantity: number;
  unitPrice: string;
  unitWeightKg: number;
}

export interface PlaceOrderInput {
  currencyCode: string;
  pickupLine: string;
  pickupLat: number;
  pickupLng: number;
  dropoffLine: string;
  dropoffLat: number;
  dropoffLng: number;
  lines: LineItemInput[];
}
