import { ChevronRight, LayoutGrid, LockKeyhole, LogOut, MapPin, Package, UserRound } from "lucide-react";
import { useEffect, useRef } from "react";
import { NavLink, useLocation, useMatch } from "react-router-dom";
import { cn } from "@/lib/utils";

const links = [
    { label: "Overview", hint: "Orders, wishlist and cart", to: "/account/dashboard", icon: LayoutGrid },
    { label: "Profile", hint: "Name, email and mobile", to: "/account/profile", icon: UserRound },
    { label: "Orders & Returns", hint: "Track, return or reorder", to: "/account/orders", icon: Package },
    { label: "Addresses", hint: "Saved delivery addresses", to: "/account/address", icon: MapPin },
    { label: "Password", hint: "Change your password", to: "/account/change-password", icon: LockKeyhole },
];

export default function AccountSidebar({ openLogoutModal }) {
    const isAccountIndex = Boolean(useMatch({ path: "/account", end: true }));
    const navRef = useRef(null);
    const { pathname } = useLocation();

    // On phones the nav is a scrolling row; keep the current page's chip in view.
    useEffect(() => {
        const nav = navRef.current;
        const active = nav?.querySelector('[aria-current="page"]');
        if (!nav || !active || nav.scrollWidth <= nav.clientWidth) return;
        nav.scrollTo({ left: active.offsetLeft - 8, behavior: "smooth" });
    }, [pathname]);

    return (
        <aside className="min-w-0 rounded-card border border-black/[0.06] bg-white p-2 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_color-mix(in_srgb,var(--color-primary)_45%,transparent)] lg:sticky lg:top-28 lg:p-3">
            <p className="m-0 hidden px-3 pt-2 pb-3 text-[0.6875rem] font-semibold tracking-[0.18em] text-black uppercase lg:block">
                My account
            </p>

            {/* Phones/tablets: one scrollable row of chips. Desktop: a list of cards. */}
            <nav
                ref={navRef}
                aria-label="Account navigation"
                className="-mx-1 flex snap-x gap-1.5 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] lg:mx-0 lg:grid lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0"
            >
                {links.map(({ label, hint, to, icon: Icon }) => (
                    <NavLink
                        key={to}
                        to={isAccountIndex && to === "/account/dashboard" ? "/account" : to}
                        end={to !== "/account/orders"}
                        className={({ isActive }) =>
                            cn(
                                "group relative flex shrink-0 snap-start items-center gap-3 rounded-xl border px-2.5 py-2 text-black no-underline transition-colors lg:px-3 lg:py-2.5",
                                isActive
                                    ? "border-primary/30 bg-primary-subtle"
                                    : "border-transparent hover:bg-primary-subtle/60"
                            )
                        }
                    >
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <span aria-hidden="true" className="absolute top-3 bottom-3 -left-2 hidden w-1 rounded-full bg-primary lg:block" />
                                )}
                                <span
                                    className={cn(
                                        "grid size-8 shrink-0 place-items-center rounded-lg transition-colors lg:size-10 lg:rounded-xl",
                                        isActive
                                            ? "bg-gradient-to-br from-primary to-[color-mix(in_srgb,var(--color-primary)_75%,black)] text-white shadow-[0_6px_14px_-6px_color-mix(in_srgb,var(--color-primary)_90%,transparent)]"
                                            : "border border-primary/20 bg-white text-primary group-hover:border-primary/40"
                                    )}
                                >
                                    <Icon className="size-4 lg:size-[1.125rem]" strokeWidth={1.75} aria-hidden="true" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className={cn("block text-sm whitespace-nowrap", isActive ? "font-semibold" : "font-medium")}>
                                        {label}
                                    </span>
                                    <span className="hidden truncate text-xs font-light lg:block">{hint}</span>
                                </span>
                                <ChevronRight
                                    className={cn(
                                        "hidden size-4 shrink-0 transition-transform lg:block",
                                        isActive ? "text-primary" : "text-black/30 group-hover:translate-x-0.5"
                                    )}
                                    aria-hidden="true"
                                />
                            </>
                        )}
                    </NavLink>
                ))}

                <button
                    type="button"
                    onClick={openLogoutModal}
                    className="flex shrink-0 cursor-pointer items-center gap-3 rounded-xl border border-transparent bg-transparent px-2.5 py-2 text-black transition-colors hover:bg-primary-subtle/60 lg:hidden"
                >
                    <span className="grid size-8 place-items-center rounded-lg border border-primary/20 bg-white text-primary">
                        <LogOut className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="text-sm font-medium whitespace-nowrap">Log out</span>
                </button>
            </nav>

            <div className="mx-3 my-3 hidden h-px bg-black/[0.06] lg:block" />
            <button
                type="button"
                onClick={openLogoutModal}
                className="hidden w-full cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent px-3 py-2.5 text-left text-black transition-colors hover:bg-primary-subtle/60 lg:flex"
            >
                <span className="grid size-10 place-items-center rounded-xl border border-primary/20 bg-white text-primary">
                    <LogOut className="size-[1.125rem]" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold">Log out</span>
            </button>
        </aside>
    );
}
