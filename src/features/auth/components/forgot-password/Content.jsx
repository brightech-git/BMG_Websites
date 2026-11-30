import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, KeyRound, LockKeyhole, ShieldCheck, Smartphone } from "lucide-react";

import { forgotPassword, resetPassword, clearError } from "../../../../redux/slices/userSlice";
import loginImage from "../../../../assets/images/login.png";
import { Alert, Button, PasswordStrength } from "@/components/ui";
import { NumberField, OtpField, PasswordField } from "@/components/form";
import AuthShell, { AuthFootnote, fadeUp } from "../AuthShell";

const RESEND_SECONDS = 30;

const mobileSchema = z.object({
    contactNumber: z.string().regex(/^\d{10}$/, "Enter your 10-digit mobile number"),
});

const resetSchema = z.object({
    otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
    newPassword: z
        .string()
        .min(6, "Use at least 6 characters")
        .regex(/(?=.*[A-Z])(?=.*[a-z])(?=.*\d)/, "Include an uppercase letter, a lowercase letter and a number"),
});

const POINTS = [
    { icon: Smartphone, title: "1. Enter your mobile", text: "We'll text a one-time code" },
    { icon: KeyRound, title: "2. Code + new password", text: "Set it in one step and sign in" },
    { icon: ShieldCheck, title: "Private and secure", text: "Codes expire after a short time" },
];

function errorText(err, fallback) {
    if (typeof err === "string") return err;
    return err?.message || fallback;
}

/* ---------------- Step 1: mobile number ---------------- */
function MobileStep({ defaultNumber, onSent }) {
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
            await dispatch(forgotPassword(contactNumber)).unwrap();
            onSent(contactNumber);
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
                    label="Registered mobile number"
                    required
                    preset="phone"
                    autoFocus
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

/* ---------------- Step 2: code + new password ---------------- */
function ResetStep({ contactNumber, onChangeNumber, onDone }) {
    const dispatch = useDispatch();
    const [serverError, setServerError] = useState(null);
    const [seconds, setSeconds] = useState(RESEND_SECONDS);
    const [resending, setResending] = useState(false);
    const {
        control,
        handleSubmit,
        formState: { isSubmitting },
    } = useForm({
        resolver: zodResolver(resetSchema),
        mode: "onTouched",
        defaultValues: { otp: "", newPassword: "" },
    });
    const newPassword = useWatch({ control, name: "newPassword" });

    useEffect(() => {
        if (seconds <= 0) return undefined;
        const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
        return () => clearTimeout(t);
    }, [seconds]);

    const onSubmit = async ({ otp, newPassword: pwd }) => {
        setServerError(null);
        try {
            await dispatch(resetPassword({ contactNumber, otp, newPassword: pwd })).unwrap();
            onDone();
        } catch (err) {
            setServerError(errorText(err, "We couldn't reset your password. Check the code and try again."));
        }
    };

    const resend = async () => {
        setResending(true);
        setServerError(null);
        try {
            await dispatch(forgotPassword(contactNumber)).unwrap();
            setSeconds(RESEND_SECONDS);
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

            <OtpField control={control} name="otp" label="Verification code" required />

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

            <div className="grid gap-2">
                <PasswordField
                    control={control}
                    name="newPassword"
                    label="New password"
                    required
                    placeholder="Create a new password"
                    autoComplete="new-password"
                    startIcon={<LockKeyhole className="text-primary" />}
                />
                <PasswordStrength value={newPassword} />
            </div>

            <Button type="submit" size="lg" block loading={isSubmitting}>
                {isSubmitting ? "Updating password" : "Reset password"}
            </Button>
        </form>
    );
}

/* ---------------- Page ---------------- */
const ForgotPassword = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [contactNumber, setContactNumber] = useState(null);
    const [done, setDone] = useState(false);

    useEffect(() => {
        dispatch(clearError());
    }, [dispatch]);

    useEffect(() => {
        if (!done) return undefined;
        const t = setTimeout(() => navigate("/login", { replace: true }), 2000);
        return () => clearTimeout(t);
    }, [done, navigate]);

    const step = done ? 3 : contactNumber ? 2 : 1;

    return (
        <AuthShell
            image={loginImage}
            headline={<>Locked out?<br />Back in two steps.</>}
            subline="Reset your password with a one-time code sent to your registered mobile number."
            points={POINTS}
            title={step === 1 ? "Forgot password" : step === 2 ? "Set a new password" : "Password updated"}
            description={
                step === 1
                    ? "Enter your registered mobile number to get a code"
                    : step === 2
                      ? "Enter the code and choose a new password"
                      : "Taking you to sign in"
            }
            icon={KeyRound}
        >
            {step < 3 && (
                <motion.ol variants={fadeUp} custom={0} className="m-0 mb-6 flex list-none items-center justify-center gap-3 p-0 text-xs">
                    {["Mobile number", "New password"].map((label, i) => {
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

            {step === 1 && <MobileStep defaultNumber={contactNumber} onSent={setContactNumber} />}
            {step === 2 && (
                <ResetStep contactNumber={contactNumber} onChangeNumber={() => setContactNumber(null)} onDone={() => setDone(true)} />
            )}
            {step === 3 && (
                <div className="grid gap-5">
                    <Alert variant="success" title="All set">
                        Your password has been changed. You can now sign in with your new password.
                    </Alert>
                    <Button size="lg" block onClick={() => navigate("/login", { replace: true })}>
                        Go to sign in
                    </Button>
                </div>
            )}

            <p className="mt-8 mb-0 text-center text-sm text-black">
                Remembered it?{" "}
                <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
                    Back to sign in
                </Link>
            </p>
            <AuthFootnote />
        </AuthShell>
    );
};

export default ForgotPassword;
