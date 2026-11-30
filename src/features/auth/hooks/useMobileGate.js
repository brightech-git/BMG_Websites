import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { fetchUser } from "../../../redux/slices/userSlice";
import { hasVerifiedMobile, verifyMobileUrl } from "../lib/mobileVerification";

/**
 * Returns `ensureMobile()` for actions like Add to cart and Buy now.
 * Resolves true when the signed-in user has a verified mobile number.
 * Otherwise it re-checks the profile API once (the stored copy may be stale)
 * and, if the number is still missing, sends the user to /verify-mobile
 * with a redirect back to where they were. Resolves false in that case.
 */
export function useMobileGate() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const user = useSelector((state) => state.user.user);

    return useCallback(
        async (redirectTo) => {
            if (hasVerifiedMobile(user)) return true;
            try {
                const fresh = await dispatch(fetchUser()).unwrap();
                if (hasVerifiedMobile(fresh)) return true;
            } catch {
                /* fall through to verification */
            }
            navigate(verifyMobileUrl(redirectTo ?? location.pathname + location.search));
            return false;
        },
        [user, dispatch, navigate, location.pathname, location.search]
    );
}
