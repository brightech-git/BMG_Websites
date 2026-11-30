import * as React from "react";
import { cn } from "@/lib/utils";
import { controlClasses } from "./input";

const Textarea = React.forwardRef(function Textarea({ className, rows = 4, invalid, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      data-slot="textarea"
      aria-invalid={invalid || props["aria-invalid"] || undefined}
      className={cn(controlClasses, "h-auto min-h-24 resize-y px-3.5 py-2.5 leading-relaxed", className)}
      {...props}
    />
  );
});

export { Textarea };
