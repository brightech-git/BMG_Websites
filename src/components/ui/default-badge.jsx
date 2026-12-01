import { BadgeCheck, Star } from "lucide-react";
import { cn } from "@/lib/utils";

// Polished emerald: light band across the top, deeper green below, like enamel on metal.
const green =
  "border border-[#15803d] bg-[linear-gradient(180deg,#4ade80_0%,#22c55e_28%,#16a34a_55%,#15803d_78%,#166534_100%)] text-white " +
  "shadow-[inset_0_1px_0_rgb(255_255_255/0.55),inset_0_-1px_0_rgb(0_0_0/0.2),0_3px_8px_-3px_rgb(22_101_52/0.7)] " +
  "[text-shadow:0_1px_0_rgb(0_0_0/0.25)]";

function Shine() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      <span className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent motion-safe:animate-shine" />
    </span>
  );
}


export function DefaultBadge({ variant = "pill", label = "Default", icon: Icon = Star, blink = false, className }) {
  if (variant === "ribbon") {
    return (
      <span className={cn("absolute -right-2 top-3 z-10", blink && "motion-safe:animate-blink", className)}>
        <span
          className={cn(
            "relative inline-flex h-7 items-center gap-1.5 rounded-l-md pr-3 pl-2.5 text-[0.6875rem] font-semibold tracking-[0.12em] uppercase",
            green
          )}
        >
          <Icon className={cn("size-3", Icon === Star && "fill-white")} aria-hidden="true" />
          {label}
          <Shine />
        </span>
        {/* folded tail under the card edge */}
        <span
          aria-hidden="true"
          className="absolute top-full right-0 size-0 border-t-[6px] border-r-[8px] border-t-[#14532d] border-r-transparent"
        />
      </span>
    );
  }
  return (
    <span
      className={cn(
        "relative inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[0.6875rem] font-semibold tracking-[0.08em] uppercase",
        green,
        className
      )}
    >
      <Star className="size-3 fill-white" aria-hidden="true" />
      {label}
      <Shine />
    </span>
  );
}

/** Shiny green "Verified" pill, same finish as the Default badge. */
export function VerifiedBadge({ label = "Verified", className }) {
  return (
    <span
      className={cn(
        "relative inline-flex h-5 items-center gap-1 overflow-hidden rounded-full px-2 text-[0.625rem] font-semibold tracking-[0.08em] uppercase",
        green,
        className
      )}
    >
      <BadgeCheck className="size-3" strokeWidth={2.25} aria-hidden="true" />
      {label}
      <Shine />
    </span>
  );
}

// Brand finish: same enamel look as `green`, built from the primary token.
const brand =
  "border border-[color-mix(in_srgb,var(--color-primary)_70%,black)] " +
  "bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-primary)_65%,white)_0%,var(--color-primary)_45%,color-mix(in_srgb,var(--color-primary)_78%,black)_100%)] text-white " +
  "shadow-[inset_0_1px_0_rgb(255_255_255/0.5),inset_0_-1px_0_rgb(0_0_0/0.2),0_3px_8px_-3px_color-mix(in_srgb,var(--color-primary)_80%,black)] " +
  "[text-shadow:0_1px_0_rgb(0_0_0/0.25)]";

/**
 * Small shiny pill for product tags such as "Combo" or "45% off".
 *   <ShineBadge tone="green" icon={Layers}>Combo</ShineBadge>
 *   <ShineBadge tone="brand">45% off</ShineBadge>
 */
export function ShineBadge({ tone = "green", icon: Icon, blink = false, children, className }) {
  return (
    <span
      className={cn(
        "relative inline-flex h-6 items-center gap-1 overflow-hidden rounded-full px-2.5 text-[0.6875rem] font-semibold tracking-[0.06em] uppercase",
        tone === "brand" ? brand : green,
        blink && "motion-safe:animate-blink",
        className
      )}
    >
      {Icon && <Icon className="size-3" strokeWidth={2.25} aria-hidden="true" />}
      {children}
      <Shine />
    </span>
  );
}
