"use client";

import { useState } from "react";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useApiToken } from "@/hooks/use-api-token";
import type { LineItemInput, OrderView } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const TEL_AVIV = { lat: 32.0853, lng: 34.7818 };
const JERUSALEM = { lat: 31.7683, lng: 35.2137 };

interface Props {
  onCreated: (order: OrderView) => void;
}

export function NewOrderDialog({ onCreated }: Props) {
  const getToken = useApiToken();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [pickup, setPickup] = useState("Skylift Depot, Tel Aviv");
  const [dropoff, setDropoff] = useState("Home, Jerusalem");
  const [lines, setLines] = useState<LineItemInput[]>([
    { description: "", quantity: 1, unitPrice: "0.00", unitWeightKg: 0.5 },
  ]);

  function updateLine(i: number, patch: Partial<LineItemInput>) {
    setLines((prev) =>
      prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)),
    );
  }

  function addLine() {
    setLines((prev) => [
      ...prev,
      { description: "", quantity: 1, unitPrice: "0.00", unitWeightKg: 0.5 },
    ]);
  }

  function removeLine(i: number) {
    setLines((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function submit() {
    setSubmitting(true);
    try {
      const order = await api.orders.place(
        {
          currencyCode: "ILS",
          pickupLine: pickup,
          pickupLat: TEL_AVIV.lat,
          pickupLng: TEL_AVIV.lng,
          dropoffLine: dropoff,
          dropoffLat: JERUSALEM.lat,
          dropoffLng: JERUSALEM.lng,
          lines,
        },
        getToken,
      );
      toast.success("Order placed", {
        description: `Draft ${order.id.slice(0, 8)} created.`,
      });
      onCreated(order);
      setOpen(false);
      setLines([
        { description: "", quantity: 1, unitPrice: "0.00", unitWeightKg: 0.5 },
      ]);
    } catch (e) {
      const msg = e instanceof ApiError ? e.detail : "Something went wrong";
      toast.error("Couldn't place order", { description: msg });
    } finally {
      setSubmitting(false);
    }
  }

  const totalWeight = lines.reduce(
    (sum, l) => sum + l.unitWeightKg * l.quantity,
    0,
  );
  const overweight = totalWeight > 5;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus /> New order
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>New delivery</DialogTitle>
          <DialogDescription>
            Build the order. Confirmation happens after it&apos;s placed.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="pickup">Pickup</Label>
              <Input
                id="pickup"
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dropoff">Dropoff</Label>
              <Input
                id="dropoff"
                value={dropoff}
                onChange={(e) => setDropoff(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Items</Label>
              <span
                className={`font-mono text-xs tabular ${
                  overweight ? "text-destructive" : "text-muted-foreground"
                }`}
              >
                {totalWeight.toFixed(1)} / 5.0 kg
              </span>
            </div>

            <div className="space-y-2">
              {lines.map((line, i) => (
                <div
                  key={i}
                  className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-2"
                >
                  <Input
                    placeholder="Item description"
                    value={line.description}
                    onChange={(e) =>
                      updateLine(i, { description: e.target.value })
                    }
                  />
                  <Input
                    className="w-16 text-center"
                    type="number"
                    min={1}
                    value={line.quantity}
                    onChange={(e) =>
                      updateLine(i, { quantity: Number(e.target.value) })
                    }
                  />
                  <Input
                    className="w-20"
                    placeholder="0.00"
                    value={line.unitPrice}
                    onChange={(e) =>
                      updateLine(i, { unitPrice: e.target.value })
                    }
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeLine(i)}
                    disabled={lines.length === 1}
                  >
                    <Trash2 className="text-muted-foreground" />
                  </Button>
                </div>
              ))}
            </div>

            <Button variant="outline" size="sm" onClick={addLine}>
              <Plus /> Add item
            </Button>
          </div>
        </div>

        <DialogFooter>
          <Button
            onClick={submit}
            disabled={
              submitting ||
              overweight ||
              lines.some((l) => !l.description.trim())
            }
          >
            {submitting && <Loader2 className="animate-spin" />}
            Place order
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
