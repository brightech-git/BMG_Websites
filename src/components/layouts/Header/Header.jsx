import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Heart, LogOut, Menu, ShoppingBag, UserRound, Video } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import { useDispatch } from "react-redux";
import Mobilemenu from "../Mobilemenu";
import Logo from "../../../assets/icons/logo.png";
import ItemSearch from "../Search";
import { logout } from "../../../redux/slices/userSlice";
import { useFavorites } from "../../../features/wishlist/hooks/favorites/useFavoritesQuery";
import { useCart } from "../../../features/cart/hooks/cart/useCartQuery";
import { useRatesQuery } from "../../../features/catalog/hooks/rate/useRatesQuery";
import { useGetHeaderFilters } from "../../../features/catalog/hooks/product/useFilterProducts";
import PincodeModal from "../DeliveryPincodeHeader";
import RatesDropdown from "../RatesDropdown";
import { queryClient } from "../../../component/reactQuery/queryClient";
import LogoutModal from "../../../component/logout/Logout";
import { ProductFiltersNav } from "./ProductFiltersNav";
import "./Header.css";

function HeaderAction({ to, label, icon: Icon, count = 0 }) {
  return (
    <NavLink to={to} className="store-header-action" title={label}
      aria-label={count > 0 ? `${label}, ${count} items` : label}>
      <span className="store-header-action-icon">
        <Icon strokeWidth={1.6} aria-hidden="true" />
        {count > 0 && (
          <span className="store-header-count" aria-hidden="true">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </span>
      <span className="store-header-action-label">{label}</span>
    </NavLink>
  );
}

/** True once the page has scrolled past `threshold` px (with a little hysteresis). */
function useScrolledPast(threshold = 24) {
  const [scrolled, setScrolled] = useState(() => typeof window !== "undefined" && window.scrollY > threshold);
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled((prev) => (prev ? y > 4 : y > threshold));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [threshold]);
  return scrolled;
}

export default function Header({ isAuthenticated }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const headerRef = useRef(null);
  const spacerRef = useRef(null);
  const menuButtonRef = useRef(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const { data: ratesData } = useRatesQuery();
  const { favoritesCount } = useFavorites({ enabled: isAuthenticated });
  const { cartCount } = useCart({ enabled: isAuthenticated });
  const { data: headerFiltersResponse, isLoading } = useGetHeaderFilters();
  const headers = headerFiltersResponse?.data || [];

  const scrolled = useScrolledPast(24);
  const utilityRef = useRef(null);
  // The product listing scrolls the header away so the filters and grid get the full screen.
  const { pathname } = useLocation();
  const isStatic = pathname === "/products-page";

  // The spacer always reserves the full (expanded) header height so the page never
  // jumps when the top bar slides away; the bar's height drives the slide distance.
  useLayoutEffect(() => {
    const header = headerRef.current;
    const spacer = spacerRef.current;
    const utility = utilityRef.current;
    if (isStatic) return undefined;
    const resize = () => {
      const utilityHeight = utility?.offsetHeight ?? 0;
      header.style.setProperty("--utility-height", `${utilityHeight}px`);
      // Measure only while expanded; the scrolled header is shorter on phones.
      if (!header.hasAttribute("data-scrolled") || !spacer.style.height) {
        spacer.style.height = `${header.offsetHeight}px`;
      }
    };
    const observer = new ResizeObserver(resize);
    resize();
    observer.observe(header);
    if (utility) observer.observe(utility);
    return () => observer.disconnect();
  }, [isStatic]);

  const closeMenu = () => {
    setMobileMenuOpen(false);
    menuButtonRef.current?.focus();
  };

  const confirmLogout = () => {
    setIsLogoutModalOpen(false);
    dispatch(logout());
    ["user", "user_token", "userMobileNumber", "pendingUser", "loginMethod"].forEach((key) =>
      localStorage.removeItem(key)
    );
    queryClient.clear();
    navigate("/login");
  };

  return (
    <>
      {!isStatic && <div ref={spacerRef} aria-hidden="true" />}
      <header
        ref={headerRef}
        className="store-header"
        data-static={isStatic || undefined}
        data-scrolled={(!isStatic && scrolled) || undefined}
      >
        <div ref={utilityRef} className="store-header-utility" aria-hidden={scrolled || undefined} inert={scrolled}>
          <div className="store-header-shell store-header-utility-inner">
            <Link to="/appointment" className="store-header-live">
              <span className="store-header-live-dot" aria-hidden="true" />
              <Video size={15} strokeWidth={1.75} aria-hidden="true" /> BMG Live
              <span className="store-header-live-hint">Video shopping</span>
            </Link>
            <RatesDropdown ratesData={ratesData} />
          </div>
        </div>
        <div className="store-header-shell store-header-main">
          <Link to="/" className="store-header-logo">
            <img src={Logo} alt="BMG Jewellers home" />
          </Link>
          <div className="store-header-search"><ItemSearch /></div>
          <div className="store-header-delivery"><PincodeModal /></div>
          <div className="store-header-actions">
            <HeaderAction to={isAuthenticated ? "/account" : "/login"}
              label={isAuthenticated ? "Account" : "Sign in"} icon={UserRound} />
            <HeaderAction to="/wishlist" label="Wishlist" icon={Heart} count={isAuthenticated ? favoritesCount : 0} />
            <HeaderAction to="/cart" label="Cart" icon={ShoppingBag} count={isAuthenticated ? cartCount : 0} />
            {isAuthenticated && (
              <button type="button" className="store-header-action store-header-logout" aria-label="Log out"
                title="Log out" onClick={() => setIsLogoutModalOpen(true)}>
                <span className="store-header-action-icon"><LogOut strokeWidth={1.6} aria-hidden="true" /></span>
                <span className="store-header-action-label">Log out</span>
              </button>
            )}
            <button type="button" ref={menuButtonRef} className="store-header-action store-header-menu"
              aria-label="Open menu" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(true)}>
              <span className="store-header-action-icon"><Menu strokeWidth={1.75} aria-hidden="true" /></span>
            </button>
          </div>
        </div>
        <div className="store-header-categories">
          <div className="store-header-shell">
            <ProductFiltersNav headers={headers} isLoading={isLoading} />
          </div>
        </div>
      </header>

      {isAuthenticated && (
        <LogoutModal isOpen={isLogoutModalOpen} onClose={() => setIsLogoutModalOpen(false)}
          onConfirm={confirmLogout} />
      )}

      <AnimatePresence>
        {mobileMenuOpen && (
          <Mobilemenu onClose={closeMenu}
            onLogout={isAuthenticated ? () => { closeMenu(); setIsLogoutModalOpen(true); } : undefined}
            cartCount={isAuthenticated ? cartCount : 0} wishlistCount={isAuthenticated ? favoritesCount : 0}
            ratesData={ratesData} headers={headers} />
        )}
      </AnimatePresence>
    </>
  );
}
