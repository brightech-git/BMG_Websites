import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { controlClasses } from "./input";

const sizes = { sm: "h-9", md: "h-11", lg: "h-12 text-base" };

/**
 * Browser <select> styled like the other controls. Best on mobile for short
 * lists (sort order, quantity). Pass `options` as [{ value, label }] or children.
 */
const NativeSelect = React.forwardRef(function NativeSelect(
  { className, size = "md", options, placeholder, children, invalid, ...props },
  ref
) {
  return (
    <div className="relative w-full">
      <select
        ref={ref}
        data-slot="native-select"
        aria-invalid={invalid || props["aria-invalid"] || undefined}
        className={cn(controlClasses, sizes[size], "cursor-pointer appearance-none pr-10 pl-3.5", className)}
        {...props}
      >
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {options
          ? options.map((o) => (
              <option key={o.value} value={o.value} disabled={o.disabled}>
                {o.label}
              </option>
            ))
          : children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-black/60" />
    </div>
  );
});

export { NativeSelect };
