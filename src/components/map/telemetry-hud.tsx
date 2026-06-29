"use client";

import { Gauge, Navigation, ArrowUp, Battery } from "lucide-react";
import type { TrackPointView } from "@/types/api";
import { cn } from "@/lib/utils";

interface HudProps {
  point: TrackPointView | null;
  state: "connecting" | "live" | "closed";
}

function Readout({
  icon: Icon,
  label,
  value,
  unit,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  unit: string;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <div className="leading-tight">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
        <div className="font-mono text-sm tabular text-foreground">
          {value}
          <span className="ml-0.5 text-[10px] text-muted-foreground">
            {unit}
          </span>
        </div>
      </div>
    </div>
  );
}

export function TelemetryHud({ point, state }: HudProps) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-3">
      <div className="pointer-events-auto mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg border border-border/80 bg-card/85 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "relative flex h-2 w-2",
              state === "live" && "text-signal",
            )}
          >
            {state === "live" && (
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-signal/60" />
            )}
            <span
              className={cn(
                "relative inline-flex h-2 w-2 rounded-full",
                state === "live" && "bg-signal",
                state === "connecting" && "bg-caution",
                state === "closed" && "bg-muted-foreground",
              )}
            />
          </span>
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            {state === "live"
              ? "telemetry live"
              : state === "connecting"
                ? "linking…"
                : "signal lost"}
          </span>
        </div>

        <Readout
          icon={ArrowUp}
          label="Altitude"
          value={point ? point.altitudeMeters.toFixed(0) : "—"}
          unit="m"
        />
        <Readout
          icon={Gauge}
          label="Speed"
          value={point ? point.speedKmh.toFixed(0) : "—"}
          unit="km/h"
        />
        <Readout
          icon={Navigation}
          label="Heading"
          value={point ? point.headingDegrees.toFixed(0) : "—"}
          unit="°"
        />
        <Readout
          icon={Battery}
          label="Position"
          value={
            point
              ? `${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`
              : "—"
          }
          unit=""
        />
      </div>
    </div>
  );
}
