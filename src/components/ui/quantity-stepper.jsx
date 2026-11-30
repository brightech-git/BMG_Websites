import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * - [qty] + control for cart lines and product pages.
 *
 *   <QuantityStepper value={qty} min={1} max={stock} onChange={setQty} />
 */
function QuantityStepper({ value = 1, min = 1, max = 99, onChange, disabled, size = "md", className }) {
  const dims = size === "sm" ? "h-9 [&>button]:w-9" : "h-11 [&>button]:w-11";
  const set = (n) => onChange?.(Math.min(max, Math.max(min, n)));
  return (
    <div
      className={cn(
        "inline-flex items-stretch overflow-hidden rounded-control border border-input bg-white font-sans text-sm text-black",
        dims,
        disabled && "opacity-50",
        className
      )}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || value <= min}
        onClick={() => set(value - 1)}
        className="flex cursor-pointer items-center justify-center transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Minus className="size-4" />
      </button>
      <span className="flex min-w-10 items-center justify-center border-x border-input px-2 font-medium tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || value >= max}
        onClick={() => set(value + 1)}
        className="flex cursor-pointer items-center justify-center transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}

export { QuantityStepper };
