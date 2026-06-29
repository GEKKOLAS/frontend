import { cn } from "@/lib/utils";

export function BatteryGauge({
  percentage,
  low,
}: {
  percentage: number;
  low: boolean;
}) {
  const color = low
    ? "bg-destructive"
    : percentage < 50
      ? "bg-caution"
      : "bg-signal";

  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all", color)}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span
        className={cn(
          "font-mono text-xs tabular",
          low ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {percentage}%
      </span>
    </div>
  );
}
