import * as React from "react";
import { cn } from "@/lib/utils";

/** Field label. Pass `required` to show the asterisk. */
const Label = React.forwardRef(function Label({ className, required, children, ...props }, ref) {
  return (
    <label
      ref={ref}
      data-slot="label"
      className={cn(
        "inline-flex items-center gap-1 font-sans text-sm leading-none font-medium text-black select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
      {required && <span className="text-destructive" aria-hidden="true">*</span>}
    </label>
  );
});

export { Label };
