import * as React from "react";
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Checkbox. Use `checked` + `onCheckedChange(boolean)`.
 * Wrap with <label> (or pass `label`) so the text is clickable.
 */
const Checkbox = React.forwardRef(function Checkbox({ className, label, description, id, ...props }, ref) {
  const autoId = React.useId();
  const boxId = id ?? autoId;
  const box = (
    <CheckboxPrimitive.Root
      ref={ref}
      id={boxId}
      data-slot="checkbox"
      className={cn(
        "peer flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border-[1.5px] border-black/40 bg-white text-white transition-colors outline-none hover:border-black focus-visible:ring-3 focus-visible:ring-ring/30 data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        className="flex"
        render={(p, state) => (
          <span {...p}>{state.indeterminate ? <Minus className="size-3.5" strokeWidth={3} /> : <Check className="size-3.5" strokeWidth={3} />}</span>
        )}
      />
    </CheckboxPrimitive.Root>
  );
  if (!label) return box;
  // Base UI renders the box as a <span role="checkbox">, so the text must wrap it in a
  // <label> (htmlFor does not reach it) for clicks on the text to toggle the box.
  return (
    <label className="group/checkbox flex cursor-pointer items-start gap-2.5 font-sans text-sm leading-5 text-black has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50">
      {box}
      <span className="grid gap-0.5">
        <span>{label}</span>
        {description && <span className="text-xs font-light">{description}</span>}
      </span>
    </label>
  );
});

export { Checkbox };
