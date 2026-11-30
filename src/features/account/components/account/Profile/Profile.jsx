import { KeyRound, Mail, Phone, Plus, ShieldCheck, UserRound } from "lucide-react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { VerifiedBadge } from "@/components/ui";
import AccountSectionHeader from "../AccountSectionHeader";
import { getContactNumber, getLoginMethod } from "../../../../auth/lib/mobileVerification";

function GoogleMark({ className }) {
    return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.94l3.66-2.84z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.6 10.6 0 0 0 12 1 11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
        </svg>
    );
}

function DetailTile({ icon: Icon, label, children, className }) {
    return (
        <div
            className={cn(
                "flex min-w-0 items-center gap-3.5 rounded-xl border border-primary/15 bg-primary-subtle/70 p-4 transition-colors hover:border-primary/30",
                className
            )}
        >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-primary/20 bg-white text-primary shadow-sm">
                <Icon className="size-[1.125rem]" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="min-w-0">
                <p className="m-0 text-[0.6875rem] font-semibold tracking-[0.14em] text-black uppercase">{label}</p>
                <div className="mt-0.5 text-[0.9375rem] font-medium break-words text-black">{children}</div>
            </div>
        </div>
    );
}

export default function Profile() {
    const user = useSelector((state) => state.user.user);
    const phone = getContactNumber(user);
    const isGoogle = String(user?.socialMedia || "").toUpperCase() === "GOOGLE" || getLoginMethod() === "google";

    return (
        <div className="overflow-hidden rounded-card border border-black/[0.06] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_color-mix(in_srgb,var(--color-primary)_45%,transparent)]">
            <AccountSectionHeader
                icon={UserRound}
                title="Personal details"
                description="The details linked to your BMG account"
                className="rounded-none border-0 border-b border-black/[0.06] shadow-none"
            />

            <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
                <DetailTile icon={UserRound} label="Full name">
                    {user?.username || "Not added"}
                </DetailTile>

                <DetailTile icon={Mail} label="Email address">
                    {user?.email || "Not added"}
                </DetailTile>

                <DetailTile icon={Phone} label="Mobile number">
                    {phone ? (
                        <span className="flex flex-wrap items-center gap-2">
                            +91 {phone}
                            <VerifiedBadge />
                        </span>
                    ) : (
                        <Link
                            to="/verify-mobile?redirect=%2Faccount%2Fprofile"
                            className="inline-flex items-center gap-1 font-semibold text-primary no-underline hover:underline"
                        >
                            <Plus className="size-4" aria-hidden="true" />
                            Add and verify
                        </Link>
                    )}
                </DetailTile>

                <DetailTile icon={KeyRound} label="Signed in with">
                    {isGoogle ? (
                        <span className="inline-flex items-center gap-2">
                            <GoogleMark className="size-4" />
                            Google
                        </span>
                    ) : (
                        "Mobile number and password"
                    )}
                </DetailTile>

                <div className="flex items-start gap-3 rounded-xl border border-dashed border-primary/40 bg-gradient-to-r from-primary-subtle to-white p-4 sm:col-span-2">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-[color-mix(in_srgb,var(--color-primary)_75%,black)] text-white">
                        <ShieldCheck className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <p className="m-0 self-center text-sm font-light text-black">
                        {phone
                            ? isGoogle
                                ? "Your mobile number is verified, so you can place orders and get delivery updates by SMS."
                                : "Your mobile number is your login and is verified. Keep your password private."
                            : "Add and verify a mobile number to place orders and get delivery updates."}
                    </p>
                </div>
            </div>
        </div>
    );
}
