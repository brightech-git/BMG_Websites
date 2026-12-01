import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

// Glass finish: a polished top highlight and a light sheen that sweeps across on hover.
// Both layers sit behind the label (isolate + -z-10), so text and icons stay crisp.
const glassFinish =
  "relative isolate overflow-hidden " +
  "shadow-[inset_0_1px_0_rgb(255_255_255/0.45),inset_0_-1px_0_rgb(0_0_0/0.1),0_8px_20px_-12px_rgb(0_0_0/0.45)] " +
  "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-1/2 before:rounded-t-[inherit] before:bg-gradient-to-b before:from-white/35 before:to-white/0 before:content-[''] " +
  "after:pointer-events-none after:absolute after:inset-y-0 after:-left-1/2 after:-z-10 after:w-1/3 after:-skew-x-12 after:bg-gradient-to-r after:from-transparent after:via-white/45 after:to-transparent after:content-[''] " +
  "motion-safe:after:transition-transform motion-safe:after:duration-700 motion-safe:after:ease-out hover:after:translate-x-[450%]";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-control border border-transparent font-sans font-medium whitespace-nowrap transition-colors outline-none select-none cursor-pointer focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        /** Filled brand button: the main action on a screen. */
        primary:
          "bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-primary)_88%,white),var(--color-primary)_55%,color-mix(in_srgb,var(--color-primary)_88%,black))] text-primary-foreground hover:brightness-105 active:brightness-95",
        /** Black button: strong secondary action (e.g. Buy now next to Add to cart). */
        dark: "bg-[linear-gradient(180deg,#3a3a3a,#000_60%)] text-white hover:brightness-125",
        /** Outlined brand button. */
        outline: "border-primary/70 bg-white/70 text-black backdrop-blur-md hover:bg-primary-subtle/80",
        /** Neutral outlined button for low-emphasis actions. */
        secondary: "border-border bg-white/70 text-black backdrop-blur-md hover:bg-white",
        /** Frosted glass: for use over photos, banners and coloured panels. */
        glass: "border-white/60 bg-white/25 text-black backdrop-blur-xl backdrop-saturate-150 hover:bg-white/40",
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
      /** Glass finish (highlight + hover sheen). On by default; pass glass={false} for a flat button. */
      glass: { true: "", false: "" },
    },
    compoundVariants: [
      { variant: ["primary", "dark", "outline", "secondary", "glass", "destructive"], glass: true, className: glassFinish },
    ],
    defaultVariants: { variant: "primary", size: "md", glass: true },
  }
);


const Button = React.forwardRef(function Button(
  { className, variant, size, block, glass, loading = false, disabled, children, type = "button", ...props },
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
      className={cn(buttonVariants({ variant, size, block, glass }), className)}
      {...props}
    >
      {loading && <Loader2 className="animate-ui-spin" aria-hidden="true" />}
      {children}
    </ButtonPrimitive>
  );
});

export { Button, buttonVariants };
