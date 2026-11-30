import { buttonVariants } from "@/components/ui/button";
import { controlClasses } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// Kept for older account screens that still use plain elements.
export const accountButton = buttonVariants({ variant: "primary", size: "md" });
export const accountField = cn(controlClasses, "h-11 px-3.5");

/** Card header used at the top of every account section. */
export default function AccountSectionHeader({ icon: Icon, title, description, children, className }) {
    return (
        <header
            className={cn(
                "flex flex-wrap items-center justify-between gap-4 rounded-card border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_color-mix(in_srgb,var(--color-primary)_35%,transparent)] sm:p-5",
                className
            )}
        >
            <div className="flex min-w-0 items-center gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-[color-mix(in_srgb,var(--color-primary)_75%,black)] text-white shadow-[0_6px_14px_-6px_color-mix(in_srgb,var(--color-primary)_90%,transparent)]">
                    <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                    <h2 className="m-0 text-lg font-semibold tracking-tight text-black sm:text-xl">{title}</h2>
                    {description && <p className="m-0 mt-0.5 text-sm font-light text-black">{description}</p>}
                </div>
            </div>
            {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
        </header>
    );
}
