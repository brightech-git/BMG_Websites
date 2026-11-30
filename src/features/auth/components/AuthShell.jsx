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
                    "mx-auto grid  items-stretch px-2 py-3 sm:px-3 lg:py-4",
                    "max-w-lg "
                )}
            >
               

                <div className="flex items-center justify-center  border border-border bg-background px-3 py-4 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.25)] sm:px-5 lg:rounded-l-none lg:border-l-0">
                    <motion.div initial="hidden" animate="visible" className={cn("w-full", wide ? "max-w-xl" : "max-w-sm")}>
                        <motion.div variants={fadeUp} custom={0} className="mb-6 grid justify-items-center gap-4 text-center">
                            {/* <img src={Logo} alt="BMG Jewellers" className="h-12 w-auto object-contain" /> */}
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
