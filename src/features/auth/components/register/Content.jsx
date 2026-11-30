import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, MessageSquareText, Smartphone, User } from "lucide-react";

import { signup, verifyOtp, clearError } from "../../../../redux/slices/userSlice";
import GoogleLoginButton from "./GoogleLoginButton";
import { postLoginPath } from "../../lib/mobileVerification";
import registerImg from "../../../../assets/images/register.jpeg";
import { Alert, Button, PasswordStrength } from "@/components/ui";
import { CheckboxField, NumberField, OtpField, PasswordField, TextField } from "@/components/form";
import AuthShell, { AuthDivider, AuthFootnote, fadeUp } from "../AuthShell";

const ROLES = ["ROLE_USER"];
const RESEND_SECONDS = 30;

const registerSchema = z.object({
    username: z.string().trim().min(3, "Use at least 3 characters").max(40, "Keep it under 40 characters"),
    email: z
        .string()
        .trim()
        .email("Enter a valid email address")
        .refine((v) => v.toLowerCase().endsWith("@gmail.com"), "Use a Gmail address (name@gmail.com)"),
    contactNumber: z.string().regex(/^\d{10}$/, "Enter your 10-digit mobile number"),
    password: z.string().min(6, "Use at least 6 characters"),
    terms: z.literal(true, { message: "Please accept the terms to continue" }),
});

const otpSchema = z.object({
    otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

function errorText(err, fallback) {
    if (typeof err === "string") return err;
    return err?.message || fallback;
}

/* ---------------- Step 1: details ---------------- */
function DetailsForm({ defaultValues, onDone }) {
    const dispatch = useDispatch();
    const [serverError, setServerError] = useState(null);
    const {
        control,
        handleSubmit,
        formState: { isSubmitting },
    } = useForm({
        resolver: zodResolver(registerSchema),
        mode: "onTouched",
        defaultValues: defaultValues ?? { username: "", email: "", contactNumber: "", password: "", terms: false },
    });
    const password = useWatch({ control, name: "password" });

    const onSubmit = async (values) => {
        setServerError(null);
        const { terms: _terms, ...payload } = values;
        try {
            await dispatch(signup({ ...payload, roles: ROLES })).unwrap();
            onDone(values);
        } catch (err) {
            setServerError(errorText(err, "We couldn't create your account. Please try again."));
        }
    };

    return (
        <>
            {serverError && (
                <div className="mb-3">
                    <Alert variant="error" title="Couldn't create account">{serverError}</Alert>
                </div>
            )}

            <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-2.5">
                <motion.div variants={fadeUp} custom={1}>
                    <TextField
                        control={control}
                        name="username"
                        label="Full name"
                        required
                  
                        transform="capitalize"
                        placeholder="Your name"
                        autoComplete="name"
                        startIcon={<User className="text-primary" />}
                    />
                </motion.div>
                <motion.div variants={fadeUp} custom={2}>
                    <TextField
                        control={control}
                        name="email"
                        label="Email"
                        required
                       
                        type="email"
                        inputMode="email"
                        placeholder="name@gmail.com"
                        autoComplete="email"
                        startIcon={<Mail className="text-primary" />}
                    />
                </motion.div>
                <motion.div variants={fadeUp} custom={3}>
                    <NumberField
                        control={control}
                        name="contactNumber"
                        label="Mobile number"
                        required
                      
                        preset="phone"
                        description="We'll send a verification code to this number"
                        startIcon={<Smartphone className="size-4 text-primary" />}
                    />
                </motion.div>
                <motion.div variants={fadeUp} custom={4} className="grid gap-2">
                    <PasswordField
                        control={control}
                        name="password"
                        label="Password"
                        required
                      
                        placeholder="Create a password"
                        autoComplete="new-password"
                        startIcon={<LockKeyhole className="text-primary" />}
                    />
                    <div className="lg:pl-[calc(10rem+1.25rem)]">
                        <PasswordStrength value={password} />
                    </div>
                </motion.div>
                <motion.div variants={fadeUp} custom={5}>
                    <CheckboxField
                        control={control}
                        name="terms"
                     
                        label={
                            <span className="text-xs">
                                I agree to the{" "}
                                <Link to="/terms-conditions" className="font-medium text-primary underline-offset-4 hover:underline">
                                    Terms of Service
                                </Link>{" "}
                                and{" "}
                                <Link to="/privacypolicy" className="font-medium text-primary underline-offset-4 hover:underline">
                                    Privacy Policy
                                </Link>
                            </span>
                        }
                        
                    />
                </motion.div>
                <motion.div variants={fadeUp} custom={6}>
                    <Button type="submit" size="lg" block loading={isSubmitting} className="mt-3  group">
                        {isSubmitting ? "Creating account" : "Create account"}
                        {!isSubmitting && <ArrowRight className="transition-transform group-hover:translate-x-0.5" />}
                    </Button>
                </motion.div>
            </form>

            <motion.div variants={fadeUp} custom={7}>
                <AuthDivider />
            </motion.div>
            <motion.div variants={fadeUp} custom={8} className="flex justify-center">
                <GoogleLoginButton />
            </motion.div>
            <motion.p variants={fadeUp} custom={9} className="mt-8 mb-0 text-center text-sm text-black">
                Already have an account?{" "}
                <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
                    Sign in
                </Link>
            </motion.p>
        </>
    );
}

/* ---------------- Step 2: OTP ---------------- */
function VerifyForm({ details, onBack, onVerified }) {
    const dispatch = useDispatch();
    const [serverError, setServerError] = useState(null);
    const [seconds, setSeconds] = useState(RESEND_SECONDS);
    const [resending, setResending] = useState(false);
    const {
        control,
        handleSubmit,
        formState: { isSubmitting },
    } = useForm({ resolver: zodResolver(otpSchema), defaultValues: { otp: "" } });

    useEffect(() => {
        if (seconds <= 0) return undefined;
        const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
        return () => clearTimeout(t);
    }, [seconds]);

    const onSubmit = async ({ otp }) => {
        setServerError(null);
        try {
            await dispatch(verifyOtp({ contactNumber: details.contactNumber, otp })).unwrap();
            onVerified();
        } catch (err) {
            setServerError(errorText(err, "That code didn't work. Please try again."));
        }
    };

    // Re-runs registration, which sends a fresh code.
    const resend = async () => {
        setResending(true);
        setServerError(null);
        try {
            const { terms: _terms, ...payload } = details;
            await dispatch(signup({ ...payload, roles: ROLES })).unwrap();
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
                Code sent to <span className="font-semibold">+91 {details.contactNumber}</span>
            </p>
            {serverError && <Alert variant="error">{serverError}</Alert>}
            <div className="flex justify-center">
                <OtpField
                    control={control}
                    name="otp"
                    label="Verification code"
                    required
                    className="justify-items-center"
                    onComplete={() => handleSubmit(onSubmit)()}
                />
            </div>
            <Button type="submit" size="lg" block loading={isSubmitting}>
                {isSubmitting ? "Verifying" : "Verify and continue"}
            </Button>
            <div className="flex items-center justify-between text-sm text-black">
                <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 font-medium text-black hover:text-primary"
                >
                    <ArrowLeft className="size-4" /> Edit details
                </button>
                {seconds > 0 ? (
                    <span className="font-light">Resend code in {seconds}s</span>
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
        </form>
    );
}

/* ---------------- Page ---------------- */
const RegisterContent = () => {
    const [details, setDetails] = useState(null); // set after step 1 succeeds
    const [step, setStep] = useState("details");
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const isAuthenticated = useSelector((state) => state.user.isAuthenticated);
    const user = useSelector((state) => state.user.user);
    const loading = useSelector((state) => state.user.loading);

    useEffect(() => {
        dispatch(clearError());
    }, [location.pathname, dispatch]);

    useEffect(() => {
        // Google sign-up from this page: verify mobile first when it's missing.
        if (!isAuthenticated || step !== "details" || (!user && loading)) return;
        let target = "/";
        try {
            target = JSON.parse(localStorage.getItem("lastVisited") || "{}")?.from || "/";
        } catch {
            target = localStorage.getItem("lastVisited") || "/";
        }
        navigate(postLoginPath(user, target), { replace: true });
    }, [isAuthenticated, user, loading, step, navigate]);

    const verifying = step === "verify";

    return (
        <AuthShell
            image={registerImg}
            wide={!verifying}
            headline={<>Begin your story<br />with BMG.</>}
            subline="Create an account to save favourites, track orders and get early access to new collections."
            title={verifying ? "Verify Your Number" : "Create Your Account"}
            description={verifying ? "Enter the 6-digit code we sent you" : "It takes less than a minute"}
            icon={verifying ? MessageSquareText : undefined}
        >
            {/* Step indicator */}
            <motion.ol variants={fadeUp} custom={0} className="m-0 mb-6 flex list-none items-center justify-center gap-3 p-0 text-xs">
                {["Your Details", "Verify Mobile"].map((label, i) => {
                    const active = (i === 0 && !verifying) || (i === 1 && verifying);
                    const done = i === 0 && verifying;
                    return (
                        <li key={label} className="flex items-center gap-2">
                            {i > 0 && <span className="h-px w-8 bg-border" />}
                            <span
                                className={
                                    "flex size-6 items-center justify-center rounded-full text-[11px] font-semibold " +
                                    (active || done ? "bg-primary text-white" : "bg-muted text-black")
                                }
                            >
                                {i + 1}
                            </span>
                            <span className={active ? "font-semibold text-black" : "font-light text-black"}>{label}</span>
                        </li>
                    );
                })}
            </motion.ol>

            {verifying ? (
                <VerifyForm
                    details={details}
                    onBack={() => setStep("details")}
                    onVerified={() => navigate("/", { replace: true })}
                />
            ) : (
                <DetailsForm
                    defaultValues={details}
                    onDone={(values) => {
                        setDetails(values);
                        setStep("verify");
                    }}
                />
            )}

            <AuthFootnote />
        </AuthShell>
    );
};

export default RegisterContent;
