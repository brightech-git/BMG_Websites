import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchUser } from "../redux/slices/userSlice";
import { hasVerifiedMobile, verifyMobileUrl } from "../features/auth/lib/mobileVerification";
import { Spinner } from "@/components/ui";

/**
 * Route guard for cart, wishlist, checkout and payment. Use inside
 * PrivateRoute. If the stored profile has no mobile number it asks the
 * profile API once before deciding, so a user who verified on another
 * tab or device is not sent back to the verify screen.
 */
export default function RequireMobile() {
    const dispatch = useDispatch();
    const location = useLocation();
    const user = useSelector((state) => state.user.user);
    const verified = hasVerifiedMobile(user);
    const [checked, setChecked] = useState(verified);

    useEffect(() => {
        if (verified || checked) return undefined;
        let active = true;
        dispatch(fetchUser())
            .unwrap()
            .catch(() => {})
            .finally(() => active && setChecked(true));
        return () => {
            active = false;
        };
    }, [verified, checked, dispatch]);

    if (verified) return <Outlet />;
    if (!checked) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <Spinner className="size-6" label="Checking your account" />
            </div>
        );
    }
    return <Navigate to={verifyMobileUrl(location.pathname + location.search)} replace />;
}
