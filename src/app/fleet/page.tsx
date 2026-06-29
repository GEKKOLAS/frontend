"use client";

import { useEffect, useState } from "react";
import { PlaneTakeoff, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useApiToken } from "@/hooks/use-api-token";
import type { DroneView } from "@/types/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DroneStatusBadge } from "@/components/ui/status-badge";
import { BatteryGauge } from "@/components/fleet/battery-gauge";

// Seed positions scattered around the Tel Aviv metro for new drones.
const BASES = [
  { lat: 32.0853, lng: 34.7818 },
  { lat: 32.0684, lng: 34.7745 },
  { lat: 32.1093, lng: 34.8555 },
  { lat: 32.015, lng: 34.7456 },
];

export default function FleetPage() {
  const getToken = useApiToken();
  const [drones, setDrones] = useState<DroneView[]>([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);

  function load() {
    api.drones
      .list(getToken)
      .then(setDrones)
      .catch(() => setDrones([]))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getToken]);

  async function registerDrone() {
    setRegistering(true);
    const base = BASES[drones.length % BASES.length];
    const model = `SK-${(drones.length + 1).toString().padStart(3, "0")}`;
    try {
      const d = await api.drones.register(
        { model, baseLat: base.lat, baseLng: base.lng },
        getToken,
      );
      setDrones((prev) => [...prev, d]);
      toast.success("Drone registered", { description: model });
    } catch (e) {
      toast.error("Couldn't register", {
        description: e instanceof ApiError ? e.detail : undefined,
      });
    } finally {
      setRegistering(false);
    }
  }

  const ready = drones.filter((d) => d.availableForDispatch).length;

  return (
    <div className="mx-auto max-w-4xl px-5 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Fleet</h1>
          <p className="text-sm text-muted-foreground">
            {ready} of {drones.length} ready for dispatch.
          </p>
        </div>
        <Button onClick={registerDrone} disabled={registering}>
          {registering ? <Loader2 className="animate-spin" /> : <Plus />}
          Register drone
        </Button>
      </div>

      {loading ? (
        <Card className="p-6 text-sm text-muted-foreground">Loading…</Card>
      ) : drones.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <PlaneTakeoff className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium">No drones in the fleet</p>
            <p className="text-sm text-muted-foreground">
              Register one so dispatch has something to assign.
            </p>
          </div>
          <Button onClick={registerDrone} disabled={registering} className="mt-2">
            <Plus /> Register first drone
          </Button>
        </Card>
      ) : (
        <Card className="divide-y divide-border">
          {drones.map((d) => (
            <div
              key={d.id}
              className="flex items-center justify-between gap-4 px-5 py-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-muted">
                  <PlaneTakeoff className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <div className="font-mono text-sm font-medium">
                    {d.model}
                  </div>
                  <div className="font-mono text-xs text-muted-foreground">
                    {d.lat.toFixed(4)}, {d.lng.toFixed(4)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <BatteryGauge percentage={d.batteryPercentage} low={d.batteryLow} />
                <DroneStatusBadge status={d.status} />
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
