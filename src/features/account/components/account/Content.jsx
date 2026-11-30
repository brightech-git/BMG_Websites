import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { Heart, Mail, Package, Phone, Plus, Sparkles } from "lucide-react";
import { logout } from "../../../../redux/slices/userSlice";
import { queryClient } from "../../../../component/reactQuery/queryClient";
import LogoutModal from "../../../../component/logout/Logout";
import AccountSidebar from "./AccountSidebar/AccountSideBar";
import { getContactNumber } from "../../../auth/lib/mobileVerification";
import "./logout.css";

function displayName(user) {
    return (user?.username || user?.name || user?.user?.username || "").trim() || "BMG shopper";
}

function initials(name) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase();
}

function AccountHero({ user }) {
    const name = displayName(user);
    const firstName = name.split(/\s+/)[0];
    const phone = getContactNumber(user);
    const email = user?.email;

    return (
        <div className="relative overflow-hidden bg-gradient-to-r from-[color-mix(in_srgb,var(--color-primary)_75%,black)] via-primary to-[color-mix(in_srgb,var(--color-primary)_80%,white)] text-white">
            {/* soft light + dotted texture */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_-20%,rgb(255_255_255/0.35),transparent_45%),radial-gradient(circle_at_0%_120%,rgb(0_0_0/0.18),transparent_50%)]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(rgb(255_255_255/0.5)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
            />

            <div className="relative mx-auto flex max-w-7xl flex-col gap-5 px-4 pt-7 pb-24 sm:px-6 sm:pt-9 md:flex-row md:items-center md:justify-between lg:pb-28">
                <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                    {/* silver-rimmed monogram */}
                    <span className="grid size-[4.5rem] shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#ffffff,#d4d4d4_40%,#fafafa_60%,#a3a3a3)] p-[3px] shadow-[0_10px_30px_-10px_rgb(0_0_0/0.45)] sm:size-24">
                        <span className="grid size-full place-items-center rounded-full bg-white text-2xl font-semibold tracking-wide text-black sm:text-3xl">
                            {initials(name)}
                        </span>
                    </span>

                    <div className="min-w-0">
                        <p className="m-0 flex items-center gap-1.5 text-[0.6875rem] font-semibold tracking-[0.18em] text-white uppercase">
                            <Sparkles className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            Welcome back, {firstName}
                        </p>
                        <h1 id="account-title" className="m-0 mt-1 truncate text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                            {name}
                        </h1>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-light text-white">
                            {phone ? (
                                <span className="inline-flex items-center gap-1.5">
                                    <Phone className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                                    +91 {phone}
                                </span>
                            ) : (
                                <Link
                                    to="/verify-mobile?redirect=%2Faccount%2Fprofile"
                                    className="inline-flex items-center gap-1.5 font-medium text-white underline underline-offset-4"
                                >
                                    <Plus className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                                    Add mobile number
                                </Link>
                            )}
                            {email && (
                                <span className="inline-flex min-w-0 items-center gap-1.5">
                                    <Mail className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                                    <span className="truncate">{email}</span>
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex gap-2">
                    {[
                        { to: "/account/orders", label: "My orders", icon: Package },
                        { to: "/wishlist", label: "Wishlist", icon: Heart },
                    ].map(({ to, label, icon: Icon }) => (
                        <Link
                            key={to}
                            to={to}
                            className="inline-flex h-10 items-center gap-2 rounded-full border border-white/45 bg-white/10 px-4 text-sm font-medium text-white no-underline backdrop-blur-sm transition-colors hover:bg-white hover:text-black"
                        >
                            <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
                            {label}
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function AccountPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const user = useSelector((state) => state.user.user);
    const [showLogout, setShowLogout] = useState(false);

    function confirmLogout() {
        dispatch(logout());
        for (const key of ["user", "user_token", "userMobileNumber", "pendingUser", "loginMethod"]) {
            localStorage.removeItem(key);
        }
        queryClient.clear();
        navigate("/login", { replace: true });
    }

    return (
        <section aria-labelledby="account-title" className="min-h-screen bg-primary-subtle/60 pb-12">
            <AccountHero user={user} />

            <div className="relative mx-auto -mt-16 max-w-7xl px-3 sm:px-6 lg:-mt-20">
                <div className="grid items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-6">
                    <AccountSidebar openLogoutModal={() => setShowLogout(true)} />
                    <div className="min-w-0">
                        <Outlet />
                    </div>
                </div>
            </div>

            <LogoutModal isOpen={showLogout} onClose={() => setShowLogout(false)} onConfirm={confirmLogout} />
        </section>
    );
}
