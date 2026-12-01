import React, { useEffect, useState } from 'react';
import { Heart, ShoppingBag, Check, Loader2, Layers } from 'lucide-react';
import { useFavorites } from '../../../wishlist/hooks/favorites/useFavoritesQuery';
import { useCart } from '../../../cart/hooks/cart/useCartQuery';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import fallbackImage from '../../../../assets/icons/fallback.jpg';
import { useMobileGate } from '../../../auth/hooks/useMobileGate';
import { formatCurrency, formatWeight } from '../../../../utils/index.js';
import { cn } from '@/lib/utils';
import { DefaultBadge, ShineBadge } from '@/components/ui';

import "animate.css";

const ProductCard = ({ item }) => {

    const { isFavorite, addToFavorite, removeFavorite } = useFavorites();
    const { cartItems, addToCartHandler, isLoading: isCartLoading } = useCart();

    const cartProducts = cartItems?.data?.products || [];
    const isAuthenticated = useSelector((state) => state.user.isAuthenticated);
    const ensureMobile = useMobileGate();
    const navigate = useNavigate();
    const location = useLocation();

    const [heartAnimation, setHeartAnimation] = useState(false);
    const [cartAnimation, setCartAnimation] = useState(false);
    const [isTouchDevice, setIsTouchDevice] = useState(false);
    const [loadingState, setLoadingState] = useState(true);
    const [hover, setHover] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);

    // Check if item is in wishlist
    const isWishlisted = isFavorite(item?.TAGKEY);

    useEffect(() => {
        const timer = setTimeout(() => setLoadingState(false), 500);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        const checkTouchDevice = () => {
            setIsTouchDevice(('ontouchstart' in window) || (navigator.maxTouchPoints > 0));
        };
        checkTouchDevice();
        window.addEventListener('resize', checkTouchDevice);
        return () => window.removeEventListener('resize', checkTouchDevice);
    }, []);

    const getProductImages = () => {
        try {
            const imageData = item?.ImagePath;
            if (!imageData) return [fallbackImage];

            const parsedImages =
                typeof imageData === "string" ? JSON.parse(imageData) : imageData;

            if (!Array.isArray(parsedImages)) return [fallbackImage];

            const validImages =
                parsedImages.length > 0
                    ? parsedImages.map((img) =>
                        img.startsWith("http")
                            ? img
                            : `https://app.bmgjewellers.com${img}`
                    )
                    : [fallbackImage];

            return validImages;
        } catch (error) {
            console.error("Error parsing product images:", error);
            return [fallbackImage];
        }
    };

    const productImages = getProductImages();
    const hasMultipleImages = productImages.length > 1;

    const productName = (item?.SUBITEMNAME || item?.ItemName || 'Jewelry Item').toLowerCase();


    const originalPrice = parseFloat(item?.GrandTotal) || 0;

    const currentPrice = parseFloat(item?.FinalAmount) > 0
        ? parseFloat(item.FinalAmount)
        : parseFloat(item?.GrandTotal || 0);

    const offer = parseFloat(item?.OfferPercentage);
    const discountPercentage = offer > 0
        ? Math.round(offer)
        : originalPrice > currentPrice && originalPrice > 0
            ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
            : 0;
    const netWeight = parseFloat(item?.NETWT);
    const purity = item?.PURITY ? String(item.PURITY) : "";

    const addItemToCart = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!isAuthenticated) {
            toast.error("Please login to add to cart");
            navigate("/login");
            return;
        }

        if (!(await ensureMobile())) return;

        addToCartHandler(item);
        setCartAnimation(true);
        setTimeout(() => setCartAnimation(false), 600);
    };

    const toggleWishlist = (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!isAuthenticated) {
            toast.info('🔐 Please log in to add items to your favorite.');
            navigate('/login', { state: { from: location.pathname } });
            return;
        }

        if (!item?.TAGKEY) return;

        setHeartAnimation(true);

        if (isWishlisted) {
            removeFavorite(item.TAGKEY);

        } else {
            addToFavorite(item);

        }

        setTimeout(() => setHeartAnimation(false), 600);
    };

    const clickProduct = (e) => {
        e.preventDefault();
        e.stopPropagation();
        navigate(`/products-page/${item?.TAGKEY}`);
    };

    const isInCart = Array.isArray(cartProducts) &&
        cartProducts.some(cartItem => cartItem.TAGKEY === item?.TAGKEY);

    if (loadingState || !item) {
        return (
            <div className="w-full overflow-hidden rounded-card border border-black/[0.06] bg-white motion-safe:animate-pulse" aria-hidden="true">
                <div className="aspect-square bg-primary-subtle" />
                <div className="space-y-3 p-3">
                    <div className="h-4 w-3/4 rounded-full bg-primary-subtle" />
                    <div className="h-4 w-1/2 rounded-full bg-primary-subtle/60" />
                    <div className="h-9 rounded-control bg-primary-subtle/60" />
                </div>
            </div>
        );
    }

    const isCombo = !!item.ComboId;

    return (
        <article
            className="group/card relative flex h-full w-full flex-col rounded-card border border-black/[0.06] bg-white transition-[box-shadow,border-color] duration-300 hover:border-primary/30 hover:shadow-[0_18px_40px_-22px_color-mix(in_srgb,var(--color-primary)_55%,transparent)]"
        >
            {/* Combo: folded ribbon over the card edge, same finish as the Default address badge */}
            {isCombo && <DefaultBadge variant="ribbon" label="Combo" icon={Layers} />}

            {/* Image */}
            <div
                className="relative aspect-square cursor-pointer overflow-hidden rounded-t-card bg-primary-subtle/40"
                onClick={clickProduct}
                onMouseEnter={() => !isTouchDevice && setHover(true)}
                onMouseLeave={() => !isTouchDevice && setHover(false)}
            >
                <img
                    src={productImages[0]}
                    alt={productName}
                    onLoad={() => setImageLoaded(true)}
                    className={cn(
                        "absolute inset-0 size-full object-cover transition-[opacity,scale] duration-500 ease-out",
                        hasMultipleImages && hover ? "opacity-0" : "opacity-100",
                        !imageLoaded && "opacity-0",
                        !hasMultipleImages && "group-hover/card:scale-105"
                    )}
                    loading="lazy"
                    decoding="async"
                />
                {hasMultipleImages && (
                    <img
                        src={productImages[1]}
                        alt=""
                        aria-hidden="true"
                        className={cn(
                            "absolute inset-0 size-full object-cover transition-[opacity,scale] duration-700 ease-out",
                            hover ? "scale-105 opacity-100" : "scale-100 opacity-0"
                        )}
                        loading="lazy"
                        decoding="async"
                    />
                )}
                {!imageLoaded && (
                    <div className="absolute inset-0 grid place-items-center">
                        <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
                    </div>
                )}

                {/* Discount: shiny brand pill that blinks softly to draw the eye */}
                {discountPercentage > 0 && (
                    <div className="absolute top-2.5 left-2.5 z-10">
                        <ShineBadge tone="brand" blink>{discountPercentage}% off</ShineBadge>
                    </div>
                )}

                {/* Wishlist */}
                {!isCombo && (
                    <button
                        type="button"
                        onClick={toggleWishlist}
                        aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                        aria-pressed={isWishlisted}
                        className={cn(
                            "absolute top-2.5 right-2.5 grid size-9 cursor-pointer place-items-center rounded-full bg-white/95 text-black shadow-sm backdrop-blur transition-[transform,opacity] hover:scale-110 active:scale-95",
                            !isTouchDevice && !isWishlisted && "sm:opacity-0 sm:group-hover/card:opacity-100 sm:focus-visible:opacity-100",
                            heartAnimation && "animate__animated animate__heartBeat"
                        )}
                    >
                        <Heart
                            className={cn("size-4", isWishlisted && "fill-primary text-primary")}
                            strokeWidth={1.75}
                            aria-hidden="true"
                        />
                    </button>
                )}
            </div>

            {/* Details */}
            <div className="flex flex-1 flex-col p-3 sm:p-3.5">
                <h3
                    className="m-0 cursor-pointer truncate text-[12px] sm:text-sm  font-medium text-black capitalize sm:text-[0.9375rem]"
                    title={productName}
                    onClick={clickProduct}
                >
                    {productName}
                </h3>

                {/* {(purity || netWeight > 0 || (isCombo && item.comboItems?.length > 0)) && (
                    <div className="mt-0.5 flex flex-wrap gap-1.5">
                        {purity && (
                            <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[0.6875rem] font-medium text-black">{purity}</span>
                        )}
                        {netWeight > 0 && (
                            <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[0.6875rem] font-medium text-black">{formatWeight(netWeight)}</span>
                        )}
                        {isCombo && item.comboItems?.length > 0 && (
                            <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[0.6875rem] font-medium text-black">{item.comboItems.length} pieces</span>
                        )}
                    </div>
                )} */}

                <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="text-[12px] sm:text-sm font-semibold tabular-nums text-black sm:text-lg">{formatCurrency(currentPrice)}</span>
                    {originalPrice > currentPrice && (
                        <span className="text-[10px] sm:text-xs font-light tabular-nums text-black/50 line-through">{formatCurrency(originalPrice)}</span>
                    )}
                    {discountPercentage > 0 && (
                        <span className="text-[10px] sm:text-xs font-semibold text-success">({discountPercentage}% off)</span>
                    )}
                </div>

                <div className="mt-auto pt-1">
                    {isCombo ? (
                        <button
                            type="button"
                            onClick={clickProduct}
                            className="flex h-8 w-full cursor-pointer items-center justify-center rounded-control border border-primary/60 bg-white text-sm text-primary transition-colors hover:bg-primary hover:text-white"
                        >
                            View details
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={addItemToCart}
                            disabled={isCartLoading}
                            className={cn(
                                "flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-control border text-sm font-semibold transition-colors disabled:opacity-60",
                                isInCart
                                    ? "border-success bg-success text-white"
                                    : "border-primary/60 bg-white text-primary hover:bg-primary hover:text-white",
                                cartAnimation && "animate__animated animate__bounceIn"
                            )}
                        >
                            {isCartLoading ? (
                                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                            ) : isInCart ? (
                                <><Check className="size-4" aria-hidden="true" />In cart</>
                            ) : (
                                <><ShoppingBag className="size-4" strokeWidth={1.75} aria-hidden="true" />Add to cart</>
                            )}
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
};

export default ProductCard;
