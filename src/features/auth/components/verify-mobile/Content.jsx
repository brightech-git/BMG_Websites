import React, { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, BadgeCheck, PackageCheck, ShieldCheck, Smartphone } from "lucide-react";

import { fetchUser, updateMobileNumber, verifyOtp } from "../../../../redux/slices/userSlice";
import loginImage from "../../../../assets/images/login.png";
import { Alert, Button } from "@/components/ui";
import { NumberField, OtpField } from "@/components/form";
import AuthShell, { AuthFootnote, fadeUp } from "../AuthShell";
import { hasVerifiedMobile, safeRedirect } from "../../lib/mobileVerification";

const RESEND_SECONDS = 30;

const mobileSchema = z.object({
    contactNumber: z.string().regex(/^\d{10}$/, "Enter your 10-digit mobile number"),
});

const otpSchema = z.object({
    otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

const POINTS = [
    { icon: PackageCheck, title: "Order updates by SMS", text: "Dispatch and delivery alerts on your phone" },
    { icon: ShieldCheck, title: "Safer checkout", text: "Your number protects payments and returns" },
    { icon: BadgeCheck, title: "One-time step", text: "Verify once and shop freely after that" },
];

// The update-contact-number API answers 200 with a message for every case,
// so success is "OTP sent…" and anything else is an error to show.
const API_MESSAGES = {
    "Contact number already exists": "This number is already linked to another BMG account. Use a different number.",
    "Incorrect mobile number": "Enter a valid 10-digit mobile number.",
    "Contact number is required": "Enter your mobile number.",
};

function sendError(result) {
    const msg = result?.message || "";
    if (/otp sent/i.test(msg)) return null;
    return API_MESSAGES[msg] || msg || "We couldn't send the code. Please try again.";
}

function errorText(err, fallback) {
    if (typeof err === "string") return err;
    return err?.message || fallback;
}

/* ---------------- Step 1: mobile number ---------------- */
function MobileStep({ userId, defaultNumber, onSent }) {
    const dispatch = useDispatch();
    const [serverError, setServerError] = useState(null);
    const {
        control,
        handleSubmit,
        formState: { isSubmitting },
    } = useForm({
        resolver: zodResolver(mobileSchema),
        mode: "onTouched",
        defaultValues: { contactNumber: defaultNumber ?? "" },
    });

    const onSubmit = async ({ contactNumber }) => {
        setServerError(null);
        try {
            const result = await dispatch(updateMobileNumber({ userId, contactNumber })).unwrap();
            const error = sendError(result);
            if (error) setServerError(error);
            else onSent(contactNumber);
        } catch (err) {
            setServerError(errorText(err, "We couldn't send the code. Please try again."));
        }
    };

    return (
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-5">
            {serverError && <Alert variant="error">{serverError}</Alert>}
            <motion.div variants={fadeUp} custom={1}>
                <NumberField
                    control={control}
                    name="contactNumber"
                    label="Mobile number"
                    required
                    preset="phone"
                    autoFocus
                    description="We'll send a 6-digit code to this number"
                    startIcon={<Smartphone className="size-4 text-primary" />}
                />
            </motion.div>
            <motion.div variants={fadeUp} custom={2}>
                <Button type="submit" size="lg" block loading={isSubmitting} className="group">
                    {isSubmitting ? "Sending code" : "Send code"}
                    {!isSubmitting && <ArrowRight className="transition-transform group-hover:translate-x-0.5" />}
                </Button>
            </motion.div>
        </form>
    );
}

/* ---------------- Step 2: OTP ---------------- */
function OtpStep({ userId, contactNumber, onChangeNumber, onVerified }) {
    const dispatch = useDispatch();
    const [serverError, setServerError] = useState(null);
    const [seconds, setSeconds] = useState(RESEND_SECONDS);
    const [resending, setResending] = useState(false);
    const {
        control,
        handleSubmit,
        formState: { isSubmitting },
    } = useForm({
        resolver: zodResolver(otpSchema),
        mode: "onTouched",
        defaultValues: { otp: "" },
    });

    useEffect(() => {
        if (seconds <= 0) return undefined;
        const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
        return () => clearTimeout(t);
    }, [seconds]);

    const onSubmit = async ({ otp }) => {
        setServerError(null);
        try {
            await dispatch(verifyOtp({ contactNumber, otp })).unwrap();
            onVerified();
        } catch (err) {
            setServerError(errorText(err, "That code didn't work. Check it and try again."));
        }
    };

    const resend = async () => {
        setResending(true);
        setServerError(null);
        try {
            const result = await dispatch(updateMobileNumber({ userId, contactNumber })).unwrap();
            const error = sendError(result);
            if (error) setServerError(error);
            else setSeconds(RESEND_SECONDS);
        } catch (err) {
            setServerError(errorText(err, "Couldn't resend the code. Please try again."));
        } finally {
            setResending(false);
        }
    };

    return (
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-5">
            <p className="m-0 text-center text-sm text-black">
                Code sent to <span className="font-semibold">+91 {contactNumber}</span>
            </p>
            {serverError && <Alert variant="error">{serverError}</Alert>}

            <OtpField
                control={control}
                name="otp"
                label="Verification code"
                required
                onComplete={() => handleSubmit(onSubmit)()}
            />

            <div className="flex items-center justify-between text-sm text-black">
                <button
                    type="button"
                    onClick={onChangeNumber}
                    className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 font-medium text-black hover:text-primary"
                >
                    <ArrowLeft className="size-4" /> Change number
                </button>
                {seconds > 0 ? (
                    <span className="font-light">Resend in {seconds}s</span>
                ) : (
                    <button
                        type="button"
                        onClick={resend}
                        disabled={resending}
                        className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-primary hover:underline disabled:opacity-50"
                    >
                        {resending ? "Sending" : "Resend code"}
                    </button>
                )}
            </div>

            <Button type="submit" size="lg" block loading={isSubmitting}>
                {isSubmitting ? "Verifying" : "Verify and continue"}
            </Button>
        </form>
    );
}

/* ---------------- Page ---------------- */
export default function VerifyMobileContent() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const user = useSelector((state) => state.user.user);
    const redirect = safeRedirect(params.get("redirect"));
    const [contactNumber, setContactNumber] = useState(null);
    const [done, setDone] = useState(false);

    // Profile not loaded yet (e.g. fresh tab): the update API needs the user id.
    useEffect(() => {
        if (!user?.id) dispatch(fetchUser());
    }, [user?.id, dispatch]);

    useEffect(() => {
        if (!done) return undefined;
        const t = setTimeout(() => navigate(redirect, { replace: true }), 1200);
        return () => clearTimeout(t);
    }, [done, navigate, redirect]);

    // Already verified (e.g. finished in another tab): skip straight on.
    if (!done && hasVerifiedMobile(user)) return <Navigate to={redirect} replace />;

    const step = done ? 3 : contactNumber ? 2 : 1;
    const firstName = (user?.username || user?.name || "").split(" ")[0];

    return (
        <AuthShell
            image={loginImage}
            headline={<>One last step<br />before you shop.</>}
            subline="Add your mobile number so we can keep you posted on orders, deliveries and returns."
            points={POINTS}
            title={step === 3 ? "Number verified" : firstName ? `Welcome, ${firstName}` : "Verify your mobile"}
            description={
                step === 1
                    ? "Add a mobile number to your account to place orders"
                    : step === 2
                      ? "Enter the code we just sent"
                      : "Taking you back to where you were"
            }
            icon={Smartphone}
        >
            {step < 3 && (
                <motion.ol variants={fadeUp} custom={0} className="m-0 mb-6 flex list-none items-center justify-center gap-3 p-0 text-xs">
                    {["Mobile number", "Verify code"].map((label, i) => {
                        const active = step === i + 1;
                        const complete = step > i + 1;
                        return (
                            <li key={label} className="flex items-center gap-2">
                                {i > 0 && <span className="h-px w-8 bg-border" />}
                                <span
                                    className={
                                        "flex size-6 items-center justify-center rounded-full text-[11px] font-semibold " +
                                        (active || complete ? "bg-primary text-white" : "bg-muted text-black")
                                    }
                                >
                                    {i + 1}
                                </span>
                                <span className={active ? "font-semibold text-black" : "font-light text-black"}>{label}</span>
                            </li>
                        );
                    })}
                </motion.ol>
            )}

            {step === 1 && <MobileStep userId={user?.id} defaultNumber={contactNumber} onSent={setContactNumber} />}
            {step === 2 && (
                <OtpStep
                    userId={user?.id}
                    contactNumber={contactNumber}
                    onChangeNumber={() => setContactNumber(null)}
                    onVerified={() => setDone(true)}
                />
            )}
            {step === 3 && (
                <div className="grid gap-5">
                    <Alert variant="success" title="All set">
                        +91 {contactNumber} is now linked to your account.
                    </Alert>
                    <Button size="lg" block onClick={() => navigate(redirect, { replace: true })}>
                        Continue
                    </Button>
                </div>
            )}

            {step < 3 && (
                <p className="mt-8 mb-0 text-center text-sm text-black">
                    Just browsing?{" "}
                    <Link to="/" className="font-semibold text-primary underline-offset-4 hover:underline">
                        Continue to home
                    </Link>
                </p>
            )}
            <AuthFootnote>Your number is only used for your orders and account</AuthFootnote>
        </AuthShell>
    );
}
