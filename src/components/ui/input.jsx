import * as React from "react";
import { cn } from "@/lib/utils";

/** Shared look for every text-like control (input, textarea, select trigger, combobox). */
export const controlClasses =
  "w-full min-w-0 rounded-control border border-input bg-background font-sans text-sm text-black shadow-control transition-[border-color,box-shadow] outline-none placeholder:text-black/40 placeholder:font-light hover:border-black/40 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/15";

const sizes = { sm: "h-9 px-3", md: "h-11 px-3.5", lg: "h-12 px-4 text-base" };

/**
 * Plain text input. Optional `startIcon` / `endAdornment` render inside the field.
 *
 *   <Input placeholder="Full name" />
 *   <Input startIcon={<Search />} placeholder="Search jewellery" />
 */
const Input = React.forwardRef(function Input(
  { className, type = "text", size = "md", startIcon, endAdornment, wrapperClassName, invalid, ...props },
  ref
) {
  const input = (
    <input
      ref={ref}
      type={type}
      data-slot="input"
      aria-invalid={invalid || props["aria-invalid"] || undefined}
      className={cn(controlClasses, sizes[size], startIcon && "pl-10", endAdornment && "pr-11", className)}
      {...props}
    />
  );
  if (!startIcon && !endAdornment) return input;
  return (
    <div className={cn("relative w-full", wrapperClassName)}>
      {startIcon && (
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-black/50 [&_svg]:size-4">
          {startIcon}
        </span>
      )}
      {input}
      {endAdornment && (
        <span className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center text-black/60 [&_svg]:size-4">
          {endAdornment}
        </span>
      )}
    </div>
  );
});

export { Input };
