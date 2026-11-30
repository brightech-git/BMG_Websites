import * as React from "react";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cn } from "@/lib/utils";

function RadioGroup({ className, ...props }) {
  return <RadioGroupPrimitive data-slot="radio-group" className={cn("grid gap-3", className)} {...props} />;
}

const RadioGroupItem = React.forwardRef(function RadioGroupItem({ className, ...props }, ref) {
  return (
    <RadioPrimitive.Root
      ref={ref}
      data-slot="radio"
      className={cn(
        "peer flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-black/40 bg-white outline-none transition-colors hover:border-black focus-visible:ring-3 focus-visible:ring-ring/30 data-checked:border-primary data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <RadioPrimitive.Indicator className="size-2.5 rounded-full bg-primary" />
    </RadioPrimitive.Root>
  );
});

/**
 * Radio option with label, optional description, and an optional "card" look
 * (bordered tile that highlights when selected, e.g. payment methods).
 */
function RadioOption({ value, label, description, card = false, disabled, className, children }) {
  const id = React.useId();
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-start gap-2 font-sans text-sm text-black",
        card && "rounded-card border border-border bg-white p-2 h-8 transition-colors hover:border-black/40 has-data-checked:border-primary has-data-checked:bg-primary-subtle",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
    >
      <RadioGroupItem id={id} value={value} disabled={disabled} className={"w-4.5 h-4.5"} />
      <span className="grid flex-1 gap-0.5">
        <span className="font-medium">{label}</span>
        {description && <span className="text-xs font-light">{description}</span>}
        {children}
      </span>
    </label>
  );
}

export { RadioGroup, RadioGroupItem, RadioOption };
