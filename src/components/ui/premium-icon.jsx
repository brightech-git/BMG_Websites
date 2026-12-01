import { cn } from "@/lib/utils";

const sizes = {
  sm: { box: "size-9", icon: "size-4" },
  md: { box: "size-11", icon: "size-[1.125rem]" },
  lg: { box: "size-14", icon: "size-6" },
};

/**
 * Jewellery-style icon medallion: a polished disc with a soft top highlight.
 *   tone "brand"  - enamel in the primary colour, white icon
 *   tone "silver" - brushed silver disc, primary icon (suits a silver house)
 *
 *   <PremiumIcon icon={Gem} tone="silver" size="md" />
 */
export function PremiumIcon({ icon: Icon, tone = "brand", size = "md", className }) {
  const s = sizes[size] ?? sizes.md;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid shrink-0 place-items-center rounded-full",
        s.box,
        tone === "silver"
          ? "bg-[linear-gradient(145deg,#ffffff_0%,#eceff3_38%,#cfd4db_62%,#f7f8fa_100%)] text-primary shadow-[inset_0_1px_0_#fff,inset_0_-2px_4px_rgb(0_0_0/0.08),0_6px_14px_-8px_rgb(0_0_0/0.45)] ring-1 ring-black/[0.06]"
          : "bg-[linear-gradient(145deg,color-mix(in_srgb,var(--color-primary)_55%,white)_0%,var(--color-primary)_48%,color-mix(in_srgb,var(--color-primary)_72%,black)_100%)] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.45),inset_0_-2px_4px_rgb(0_0_0/0.18),0_8px_18px_-10px_var(--color-primary)]",
        className
      )}
    >
      {/* glint */}
      <span className="pointer-events-none absolute inset-x-[18%] top-[8%] h-[38%] rounded-full bg-gradient-to-b from-white/70 to-transparent opacity-70" />
      <Icon className={cn("relative", s.icon)} strokeWidth={1.6} />
    </span>
  );
}
