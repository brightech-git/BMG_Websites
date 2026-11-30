import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { ArrowRight, LockKeyhole, Smartphone } from "lucide-react";

import { login, clearError } from "../../../../redux/slices/userSlice";
import GoogleLoginButton from "../register/GoogleLoginButton";
import loginImage from "../../../../assets/images/login.png";
import { Alert, Button } from "@/components/ui";
import { NumberField, PasswordField } from "@/components/form";
import AuthShell, { AuthDivider, AuthFootnote, fadeUp } from "../AuthShell";
import { postLoginPath } from "../../lib/mobileVerification";

const loginSchema = z.object({
    contactOrEmailOrUsername: z
        .string()
        .regex(/^\d{10}$/, "Enter your 10-digit mobile number"),
    password: z.string().min(1, "Enter your password"),
});

function getRedirectTarget(location) {
    try {
        const lastVisited = JSON.parse(localStorage.getItem("lastVisited") || "{}");
        const target = lastVisited?.from || location.state?.from || "/";
        return target === "/login" ? "/" : target;
    } catch {
        return location.state?.from || "/";
    }
}

const LoginContent = () => {
    const [serverError, setServerError] = useState(null);

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const isAuthenticated = useSelector((state) => state.user.isAuthenticated);
    const user = useSelector((state) => state.user.user);
    const loading = useSelector((state) => state.user.loading);

    const {
        control,
        handleSubmit,
        watch,
        formState: { isSubmitting },
    } = useForm({
        resolver: zodResolver(loginSchema),
        mode: "onTouched",
        defaultValues: { contactOrEmailOrUsername: "", password: "" },
    });

    // Clear the server error as soon as the user edits either field.
    useEffect(() => {
        const sub = watch(() => setServerError(null));
        return () => sub.unsubscribe();
    }, [watch]);

    useEffect(() => {
        dispatch(clearError());
    }, [location.pathname, dispatch]);

    // One place decides where a signed-in user goes. Google sign-ups with no
    // mobile number land on /verify-mobile first, then continue to the target.
    useEffect(() => {
        if (!isAuthenticated || (!user && loading)) return;
        navigate(postLoginPath(user, getRedirectTarget(location)), { replace: true });
    }, [isAuthenticated, user, loading, navigate, location]);

    const onSubmit = async (values) => {
        setServerError(null);
        try {
            await dispatch(login(values)).unwrap();
        } catch (err) {
            setServerError(
                typeof err === "string" ? err : err?.message || "We couldn't sign you in. Please try again."
            );
        }
    };

    return (
        <AuthShell
           // image={loginImage}
            headline={<>Jewellery that stays<br />with you for life.</>}
            subline="Sign in to track your orders, save favourites and check out faster."
            title="Welcome back"
            description="Sign in with your registered mobile number"
        >
            {serverError && (
                <motion.div variants={fadeUp} initial="hidden" animate="visible" className="mb-5">
                    <Alert variant="error" title="Sign in failed">
                        {serverError}
                    </Alert>
                </motion.div>
            )}

            <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-5">
                <motion.div variants={fadeUp} custom={1}>
                    <NumberField
                        control={control}
                        name="contactOrEmailOrUsername"
                        label="Mobile number"
                        required
                        preset="phone"
                        startIcon={<Smartphone className="size-4 text-primary" />}
                        autoFocus
                    />
                </motion.div>

                <motion.div variants={fadeUp} custom={2} className="grid gap-2">
                    <PasswordField
                        control={control}
                        name="password"
                        label="Password"
                        required
                        placeholder="Enter your password"
                        startIcon={<LockKeyhole className="size-4 text-primary" />}
                    />
                    <Link
                        to="/forgot-password"
                        className="justify-self-end text-xs font-medium text-black underline-offset-3 hover:text-primary hover:underline"
                    >
                        Forgot password?
                    </Link>
                </motion.div>

                <motion.div variants={fadeUp} custom={3}>
                    <Button type="submit" size="sm" block loading={isSubmitting} className="group">
                        {isSubmitting ? "Signing in" : "Sign in"}
                        {!isSubmitting && <ArrowRight className="transition-transform group-hover:translate-x-0.5" />}
                    </Button>
                </motion.div>
            </form>

            <motion.div variants={fadeUp} custom={4}>
                <AuthDivider />
            </motion.div>

            <motion.div variants={fadeUp} custom={5} className="flex justify-center">
                <GoogleLoginButton />
            </motion.div>

            <motion.p variants={fadeUp} custom={6} className="mt-8 mb-0 text-center text-sm text-black">
                New to BMG?{" "}
                <Link to="/register" className="font-semibold text-primary underline-offset-4 hover:underline">
                    Create an account
                </Link>
            </motion.p>

            <motion.div variants={fadeUp} custom={7}>
                <AuthFootnote />
            </motion.div>
        </AuthShell>
    );
};

export default LoginContent;
