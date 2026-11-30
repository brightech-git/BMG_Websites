// Single source of truth for "does this user still need to verify a mobile
// number?". Google sign-ups arrive without one; the backend only saves the
// number after the OTP is verified (update-contact-number + verify-otp), so a
// 10-digit contactNumber on the profile means the number is verified.

export const LOGIN_METHOD_KEY = "loginMethod";
export const VERIFY_MOBILE_PATH = "/verify-mobile";

export function getContactNumber(user) {
    const raw = user?.contactNumber ?? user?.contact ?? "";
    const digits = String(raw).replace(/\D/g, "");
    return digits.length >= 10 ? digits.slice(-10) : "";
}

export function hasVerifiedMobile(user) {
    return getContactNumber(user).length === 10;
}

/** "google" | "password" | null, remembered across tabs and visits. */
export function getLoginMethod() {
    try {
        return localStorage.getItem(LOGIN_METHOD_KEY);
    } catch {
        return null;
    }
}

export function setLoginMethod(method) {
    try {
        localStorage.setItem(LOGIN_METHOD_KEY, method);
    } catch {
        /* storage blocked: the profile check still works without it */
    }
}

/** Keeps only same-site paths so ?redirect= can't send users off-site. */
export function safeRedirect(target, fallback = "/") {
    if (typeof target !== "string" || !target.startsWith("/") || target.startsWith("//")) return fallback;
    if (target.startsWith(VERIFY_MOBILE_PATH) || target.startsWith("/login") || target.startsWith("/register")) {
        return fallback;
    }
    return target;
}

export function verifyMobileUrl(redirectTo = "/") {
    return `${VERIFY_MOBILE_PATH}?redirect=${encodeURIComponent(safeRedirect(redirectTo))}`;
}

/** Where to send a user right after they sign in. */
export function postLoginPath(user, target = "/") {
    return hasVerifiedMobile(user) ? safeRedirect(target) : verifyMobileUrl(target);
}
