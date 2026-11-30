import React from "react";
import { motion } from "framer-motion";
import { BadgeCheck, Gem, ShieldCheck, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import Logo from "../../../assets/icons/logo.png";

const DEFAULT_POINTS = [
    { icon: BadgeCheck, title: "Hallmarked purity", text: "Certified quality on every piece" },
    { icon: Truck, title: "Safe delivery", text: "Packed with care, tracked to your door" },
    { icon: ShieldCheck, title: "Secure checkout", text: "Your details stay encrypted" },
];

export const fadeUp = {
    hidden: { opacity: 0, y: 16 },
    visible: (i = 0) => ({
        opacity: 1,
        y: 0,
        transition: { delay: 0.06 * i, duration: 0.45, ease: [0.22, 1, 0.36, 1] },
    }),
};

/**
 * Shared two-panel layout for login, register and forgot password:
 * a photo panel with brand copy on the left (desktop only) and the form card on the right.
 */
export default function AuthShell({
    image,
    imageAlt = "BMG Jewellers collection",
    headline,
    subline,
    points = DEFAULT_POINTS,
    title,
    description,
    icon: Icon,
    wide = false,
    children,
}) {
    return (
        <section className="bg-primary-subtle">
            <div
                className={cn(
                    "mx-auto grid min-h-[calc(70dvh-140px)] items-stretch px-4 py-6 sm:px-6 lg:py-10",
                    wide ? "max-w-7xl lg:grid-cols-[6fr_5fr]" : "max-w-6xl lg:grid-cols-2"
                )}
            >
                <motion.aside
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="relative hidden overflow-hidden rounded-l-[24px] lg:block"
                >
                    {/* The source photos carry a logo strip at the bottom; the taller crop hides it. */}
                    <img
                        src={image}
                        alt={imageAlt}
                        className="absolute inset-x-0 top-0 h-[118%] w-full object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/5" />
                    <div className="relative flex h-full flex-col justify-end gap-6 p-10 text-white">
                        <div className="grid gap-3">
                            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-medium tracking-wide text-white backdrop-blur-sm">
                                <Gem className="size-3.5 text-primary" />
                                BMG Jewellers
                            </span>
                            <h2 className="m-0 font-sans text-3xl leading-tight font-semibold text-white">{headline}</h2>
                            {subline && <p className="m-0 max-w-sm text-sm font-light text-white">{subline}</p>}
                        </div>
                        {points?.length > 0 && (
                            <ul className="m-0 grid list-none gap-3 border-t border-white/20 p-0 pt-6">
                                {points.map(({ icon: PointIcon, title: t, text }) => (
                                    <li key={t} className="flex items-center gap-3">
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                                            <PointIcon className="size-4" />
                                        </span>
                                        <span className="grid">
                                            <span className="text-sm font-medium text-white">{t}</span>
                                            <span className="text-xs font-light text-white">{text}</span>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </motion.aside>

                <div className="flex items-center justify-center rounded-[24px] border border-border bg-background px-5 py-8 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.25)] sm:px-10 lg:rounded-l-none lg:border-l-0">
                    <motion.div initial="hidden" animate="visible" className={cn("w-full", wide ? "max-w-xl" : "max-w-sm")}>
                        <motion.div variants={fadeUp} custom={0} className="mb-8 grid justify-items-center gap-4 text-center">
                            <img src={Logo} alt="BMG Jewellers" className="h-12 w-auto object-contain" />
                            {Icon && (
                                <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
                                    <Icon className="size-5" />
                                </span>
                            )}
                            <div className="grid gap-1">
                                <h1 className="m-0 font-sans text-2xl font-semibold text-black">{title}</h1>
                                {description && <p className="m-0 text-sm font-light text-black">{description}</p>}
                            </div>
                        </motion.div>
                        {children}
                    </motion.div>
                </div>
            </div>
        </section>
    );
}

/** "or continue with" divider used under the main button. */
export function AuthDivider({ label = "or continue with" }) {
    return (
        <div className="my-3 flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs font-light text-black">{label}</span>
            <span className="h-px flex-1 bg-border" />
        </div>
    );
}

/** Small reassurance line at the bottom of auth cards. */
export function AuthFootnote({ children = "Your details are encrypted and never shared" }) {
    return (
        <p className="mt-6 mb-0 flex items-center justify-center gap-1.5 text-xs font-light text-black">
            <ShieldCheck className="size-3.5 text-primary" />
            {children}
        </p>
    );
}
