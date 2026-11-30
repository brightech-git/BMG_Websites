import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-control border border-transparent font-sans font-medium whitespace-nowrap transition-colors outline-none select-none cursor-pointer focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        /** Filled brand button: the main action on a screen. */
        primary: "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active",
        /** Black button: strong secondary action (e.g. Buy now next to Add to cart). */
        dark: "bg-black text-white hover:bg-black/85",
        /** Outlined brand button. */
        outline: "border-primary bg-white text-black hover:bg-primary-subtle",
        /** Neutral outlined button for low-emphasis actions. */
        secondary: "border-border bg-white text-black hover:bg-muted",
        ghost: "bg-transparent text-black hover:bg-muted",
        destructive: "bg-destructive text-white hover:bg-destructive/90",
        link: "h-auto border-0 bg-transparent p-0 text-black underline-offset-4 hover:underline hover:text-primary",
      },
      size: {
        sm: "h-9 px-3 text-xs",
        md: "h-11 px-5 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "size-11",
        "icon-sm": "size-9",
      },
      block: { true: "w-full" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);


const Button = React.forwardRef(function Button(
  { className, variant, size, block, loading = false, disabled, children, type = "button", ...props },
  ref
) {
  return (
    <ButtonPrimitive
      ref={ref}
      type={type}
      data-slot="button"
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      focusableWhenDisabled={loading}
      className={cn(buttonVariants({ variant, size, block }), className)}
      {...props}
    >
      {loading && <Loader2 className="animate-ui-spin" aria-hidden="true" />}
      {children}
    </ButtonPrimitive>
  );
});

export { Button, buttonVariants };
