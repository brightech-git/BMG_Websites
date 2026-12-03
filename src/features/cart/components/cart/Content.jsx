import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Ban, BadgePercent, Check, ChevronDown, Clock3, Layers, Minus, LockKeyhole, ShieldCheck, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { Button, Dialog, DialogContent, PremiumIcon, ShineBadge } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useCart } from '../../hooks/cart/useCartQuery';
import fallbackImage from '../../../../assets/icons/silverIcon.png';
import { getProductImages } from '../../../../utils/getProductImages';
import { formatCurrency, formatNumber, formatWeight } from '../../../../utils/index.js';

const card = 'rounded-card border border-black/[0.06] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const itemName = (item) => (item.ItemName || item.SUBITEMNAME || item.ITEMNAME || 'Jewellery').toLowerCase();
const itemPrice = (item) => Number(item.FinalAmount) || Number(item.GrandTotal) || 0;
const itemMrp = (item) => Number(item.GrandTotal) || 0;

function CheckoutSteps() {
    const steps = ['Cart', 'Checkout', 'Payment'];
    return (
        <ol className="m-0 flex list-none items-center gap-2 p-0 text-xs" aria-label="Checkout progress">
            {steps.map((step, index) => (
                <li key={step} className="flex items-center gap-2">
                    <span className={cn('inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 font-semibold', index === 0 ? 'bg-primary text-white' : 'bg-white text-black ring-1 ring-black/10')}>
                        <span className={cn('grid size-4 place-items-center rounded-full text-[0.625rem]', index === 0 ? 'bg-white text-primary' : 'bg-black/[0.06] text-black')}>{index + 1}</span>
                        {step}
                    </span>
                    {index < steps.length - 1 && <span aria-hidden="true" className="h-px w-4 bg-black/15 sm:w-8" />}
                </li>
            ))}
        </ol>
    );
}

function CartHeader({ itemCount }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
                <PremiumIcon icon={ShoppingBag} size="md" />
                <div>
                    <h1 className="m-0 text-base font-semibold text-black">Your cart</h1>
                    <p className="m-0 text-xs font-normal text-black">
                        {formatNumber(itemCount, 0)} {itemCount === 1 ? 'piece' : 'pieces'} saved for you
                    </p>
                </div>
            </div>
            <CheckoutSteps />
        </div>
    );
}

/**
 * Round jewel-style selector: an enamel disc with a check when chosen,
 * a fine ring when not. Works like a checkbox for screen readers.
 */
function SelectMark({ checked, mixed = false, onToggle, label, className }) {
    const on = checked || mixed;
    return (
        <button
            type="button"
            role="checkbox"
            aria-checked={mixed ? 'mixed' : checked}
            aria-label={label}
            onClick={onToggle}
            className={cn(
                'relative grid size-6 shrink-0 cursor-pointer place-items-center rounded-full transition-all duration-200 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:outline-none',
                on
                    ? 'bg-[linear-gradient(145deg,color-mix(in_srgb,var(--color-primary)_60%,white)_0%,var(--color-primary)_50%,color-mix(in_srgb,var(--color-primary)_78%,black)_100%)] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.45),0_4px_12px_-4px_var(--color-primary)]'
                    : 'bg-white text-transparent shadow-[inset_0_1px_2px_rgb(0_0_0/0.08)] ring-[1.5px] ring-black/20 hover:ring-primary',
                className
            )}
        >
            {on && <span aria-hidden="true" className="pointer-events-none absolute inset-x-[22%] top-[10%] h-[34%] rounded-full bg-gradient-to-b from-white/60 to-transparent" />}
            {mixed ? (
                <Minus className="relative size-3.5" strokeWidth={3} aria-hidden="true" />
            ) : (
                <Check className={cn('relative size-3.5 transition-transform duration-200', checked ? 'scale-100' : 'scale-0')} strokeWidth={3} aria-hidden="true" />
            )}
        </button>
    );
}

/** Left accent bar shown on chosen rows. */
function SelectedBar({ on }) {
    return (
        <span
            aria-hidden="true"
            className={cn('absolute inset-y-3 left-0 w-[3px] rounded-r-full bg-primary transition-opacity duration-200', on ? 'opacity-100' : 'opacity-0')}
        />
    );
}

function PriceBlock({ price, mrp, size = 'sm' }) {
    const off = mrp > price && mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
    return (
        <div className="text-right">
            <p className={cn('m-0 font-semibold tabular-nums text-black', size === 'base' ? 'text-base' : 'text-sm')}>{formatCurrency(price)}</p>
            {off > 0 && (
                <p className="m-0 flex items-center justify-end gap-1.5 text-xs font-normal">
                    <del className="tabular-nums text-black/45">{formatCurrency(mrp)}</del>
                    <span className="font-semibold text-success motion-safe:animate-blink">{off}% off</span>
                </p>
            )}
        </div>
    );
}

function ItemMeta({ item }) {
    const weight = Number(item.NETWT);
    return (
        <p className="m-0 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-normal text-black">
            {weight > 0 && <span>{formatWeight(weight)}</span>}
            {weight > 0 && item.TAGNO && <span aria-hidden="true" className="size-1 rounded-full bg-black/25" />}
            {item.TAGNO && <span>Tag {item.TAGNO}</span>}
        </p>
    );
}

function RemoveButton({ label, onClick }) {
    return (
        <Button
            variant="ghost"
            size="icon-sm"
            glass={false}
            aria-label={label}
            onClick={onClick}
            className="-mt-1 -mr-1 hover:bg-destructive-soft hover:text-destructive"
        >
            <Trash2 strokeWidth={1.75} aria-hidden="true" />
        </Button>
    );
}

function CartItem({ item, onRemove, onSelect, isSelected, selectable }) {
    const name = itemName(item);
    const [image] = getProductImages(item.ImagePath, fallbackImage);
    const productUrl = `/products-page/${item.TAGKEY}`;

    return (
        <li className={cn('relative flex gap-3 px-4 py-4 transition-colors sm:gap-4 sm:px-5', isSelected ? 'bg-white' : 'bg-black/[0.02]')}>
            {selectable && <SelectedBar on={isSelected} />}
            {selectable && (
                <SelectMark checked={isSelected} onToggle={() => onSelect(item.TAGKEY)} label={`Select ${name} for checkout`} className="mt-0.5" />
            )}
            <Link to={productUrl} className="relative block size-20 shrink-0 overflow-hidden rounded-xl border border-black/[0.06] bg-primary-subtle/50 sm:size-24">
                <img src={image} alt={name} loading="lazy" className={cn('size-full object-cover transition-opacity', !isSelected && 'opacity-60')} />
            </Link>

            <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                        <h3 className="m-0 text-sm font-semibold text-black capitalize">
                            <Link to={productUrl} className="line-clamp-2 break-words text-black no-underline hover:text-primary">{name}</Link>
                        </h3>
                        <ItemMeta item={item} />
                    </div>
                    <RemoveButton label={`Remove ${name} from cart`} onClick={() => onRemove([item.TAGKEY])} />
                </div>

                <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2 py-0.5 text-xs font-semibold text-success">
                        <Truck className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                        Ships insured
                    </span>
                    <PriceBlock price={itemPrice(item)} mrp={itemMrp(item)} />
                </div>
            </div>
        </li>
    );
}

/**
 * A combo is one box: one selector and one remove for the whole set,
 * the pieces listed inside, and the combo total at the foot.
 */
function ComboCartGroup({ group, onRemove, onSelect, isSelected, selectable }) {
    const { items, name } = group;
    const price = items.reduce((sum, item) => sum + itemPrice(item), 0);
    const mrp = items.reduce((sum, item) => sum + itemMrp(item), 0);
    const weight = items.reduce((sum, item) => sum + (Number(item.NETWT) || 0), 0);
    const title = name || 'Combo set';
    const keys = items.map((item) => item.TAGKEY);

    return (
        <li className={cn('relative px-4 py-4 transition-colors sm:px-5', isSelected ? 'bg-white' : 'bg-black/[0.02]')}>
            {selectable && <SelectedBar on={isSelected} />}
            <div
                className={cn(
                    'overflow-hidden rounded-xl border transition-all duration-200',
                    isSelected
                        ? 'border-[color-mix(in_srgb,var(--color-primary)_35%,transparent)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-primary)_10%,transparent),0_10px_24px_-18px_var(--color-primary)]'
                        : 'border-black/10'
                )}
            >
                <div className="flex items-center gap-3 border-b border-black/[0.06] bg-[linear-gradient(120deg,color-mix(in_srgb,var(--color-primary)_9%,white),white_70%)] px-3.5 py-3">
                    {selectable && <SelectMark checked={isSelected} onToggle={() => onSelect(keys[0])} label={`Select ${title} combo for checkout`} />}
                    <div className="min-w-0 flex-1">
                        <ShineBadge tone="green" icon={Layers} className="mb-1 h-5 px-2 text-[0.625rem]">
                            Combo
                        </ShineBadge>
                        <h3 className="m-0 truncate text-sm font-semibold text-black capitalize">{title.toLowerCase()}</h3>
                        <p className="m-0 text-xs font-normal text-black">
                            {formatNumber(items.length, 0)} pieces{weight > 0 ? ` · ${formatWeight(weight)}` : ''} · bought together
                        </p>
                    </div>
                    <RemoveButton label={`Remove ${title} combo from cart`} onClick={() => onRemove(keys)} />
                </div>

                <ul className={cn('m-0 list-none divide-y divide-dashed divide-black/10 p-0', !isSelected && 'opacity-70')}>
                    {items.map((item, index) => {
                        const piece = itemName(item);
                        const [image] = getProductImages(item.ImagePath, fallbackImage);
                        const productUrl = `/products-page/${item.TAGKEY}`;
                        return (
                            <li key={item.TAGKEY} className="flex items-center gap-3 px-3.5 py-3">
                                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary-subtle text-[0.625rem] font-semibold text-black">
                                    {index + 1}
                                </span>
                                <Link to={productUrl} className="block size-14 shrink-0 overflow-hidden rounded-lg border border-black/[0.06] bg-primary-subtle/50 sm:size-16">
                                    <img src={image} alt={piece} loading="lazy" className="size-full object-cover" />
                                </Link>
                                <div className="min-w-0 flex-1">
                                    <Link to={productUrl} className="line-clamp-2 text-sm font-normal break-words text-black capitalize no-underline hover:text-primary">
                                        {piece}
                                    </Link>
                                    <ItemMeta item={item} />
                                </div>
                                <p className="m-0 shrink-0 text-sm font-normal tabular-nums text-black">{formatCurrency(itemPrice(item))}</p>
                            </li>
                        );
                    })}
                </ul>

                <div className="flex flex-wrap items-end justify-between gap-2 border-t border-black/[0.06] bg-primary-subtle/30 px-3.5 py-3">
                    <div>
                        <p className="m-0 text-xs font-semibold text-black">Combo price</p>
                        <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2 py-0.5 text-xs font-semibold text-success">
                            <Truck className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            Ships insured
                        </span>
                    </div>
                    <PriceBlock price={price} mrp={mrp} size="base" />
                </div>
            </div>
        </li>
    );
}

function OrderSummary({ selectedCount, subtotal, savings, shippingFee, hasShipping, totalAmount, onCheckout }) {
    return (
        <section className={cn(card, 'relative overflow-hidden')} aria-labelledby="cart-summary-title">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-[color-mix(in_srgb,var(--color-primary)_55%,white)] to-primary" />
            <div className="p-4">
                <h2 id="cart-summary-title" className=" text-base font-semibold text-black">Order summary</h2>
                <p className="m-0 mt-0.5 text-xs font-normal text-black">
                    {formatNumber(selectedCount, 0)} {selectedCount === 1 ? 'piece' : 'pieces'} selected
                </p>

                <dl className="m-0 mt-4 space-y-2.5 text-sm">
                    <div className="flex justify-between gap-3">
                        <dt className="font-normal text-black">Subtotal</dt>
                        <dd className="m-0 font-semibold tabular-nums text-black">{formatCurrency(subtotal)}</dd>
                    </div>
                    {savings > 0 && (
                        <div className="flex justify-between gap-3">
                            <dt className="font-normal text-black">Savings</dt>
                            <dd className="m-0 font-semibold tabular-nums text-success">− {formatCurrency(savings)}</dd>
                        </div>
                    )}
                    <div className="flex justify-between gap-3">
                        <dt className="font-normal text-black">Delivery</dt>
                        <dd className={cn('m-0 text-right font-semibold', hasShipping && shippingFee === 0 ? 'text-success' : 'text-black')}>
                            {hasShipping ? (shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)) : <span className="text-xs font-normal">Calculated at checkout</span>}
                        </dd>
                    </div>
                </dl>

                <div className="my-4 h-px bg-[linear-gradient(90deg,transparent,rgb(0_0_0/0.12),transparent)]" />

                <div className="flex items-end justify-between gap-3">
                    <div>
                        <p className="m-0 text-sm font-semibold text-black">{hasShipping ? 'Total' : 'Subtotal'}</p>
                        <p className="m-0 text-xs font-normal text-black">Inclusive of all taxes</p>
                    </div>
                    <p className="m-0 text-base font-semibold tabular-nums text-black">{formatCurrency(hasShipping ? totalAmount : subtotal)}</p>
                </div>

                {savings > 0 && (
                    <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-success/20 bg-success/[0.06] px-3 py-2.5">
                        <BadgePercent className="size-4 shrink-0 text-success motion-safe:animate-blink" strokeWidth={1.75} aria-hidden="true" />
                        <p className="m-0 text-xs font-normal text-black">
                            You're saving <strong className="font-semibold">{formatCurrency(savings)}</strong> on this order
                        </p>
                    </div>
                )}

                <Button block className="mt-4 h-12 group" disabled={selectedCount === 0} onClick={onCheckout}>
                    <LockKeyhole strokeWidth={1.75} aria-hidden="true" />
                    Checkout securely
                    <ArrowRight className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Button>
                <Link to="/products-page" className="mt-2 flex items-center justify-center gap-1.5 text-sm font-semibold text-black no-underline hover:text-primary">
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Continue shopping
                </Link>
            </div>

            <ul className="m-0 grid list-none gap-2.5 border-t border-black/[0.06] bg-[linear-gradient(180deg,white,var(--color-primary-subtle))] p-2 text-xs font-normal text-black">
                {[
                    { icon: ShieldCheck, text: 'BIS hallmarked 92.5 sterling silver' },
                    { icon: LockKeyhole, text: 'Secure, encrypted payments' },
                ].map(({ icon: TrustIcon, text }) => (
                    <li key={text} className="flex items-center text-[10px] gap-2.5">
                        <PremiumIcon icon={TrustIcon} tone="silver" size="sm" className="size-5" />
                        {text}
                    </li>
                ))}
                <li className="flex items-center text-[10px] gap-2.5">
                    <PremiumIcon icon={Ban} tone="silver" size="sm" className="size-5" />
                    <span>
                        No returns. Cancellation charges apply.{' '}
                        <Link to="/terms-conditions" className="font-semibold text-black underline underline-offset-2 hover:text-primary">Terms</Link>
                    </span>
                </li>
            </ul>
        </section>
    );
}

function SkeletonCartLoading() {
    return (
        <div aria-busy="true" className="bg-primary-subtle/40 px-3 py-5 sm:px-6 sm:py-8">
            <span className="sr-only">Loading cart</span>
            <div aria-hidden="true" className="mx-auto grid max-w-6xl gap-5 motion-safe:animate-pulse lg:grid-cols-[minmax(0,1fr)_22rem]">
                <div className="h-14 rounded-card bg-primary-subtle lg:col-span-2" />
                <div className="h-72 rounded-card bg-primary-subtle" />
                <div className="h-80 rounded-card bg-primary-subtle" />
            </div>
        </div>
    );
}

function EmptyCart({ onContinueShopping, error }) {
    return (
        <div className="bg-primary-subtle/40 px-3 py-10 sm:px-6 sm:py-16">
            <section className={cn(card, 'mx-auto flex max-w-md flex-col items-center px-6 py-12 text-center')}>
                <PremiumIcon icon={ShoppingBag} size="lg" />
                <h1 className="m-0 mt-5 text-base font-semibold text-black">{error ? 'Cart unavailable' : 'Your cart is empty'}</h1>
                <p className="m-0 mt-1 max-w-xs text-sm font-normal text-black">
                    {error ? 'We could not load your cart. Please try again in a moment.' : 'Explore the collection and add the silver pieces you love.'}
                </p>
                <Button className="mt-6" onClick={onContinueShopping}>
                    Browse jewellery
                    <ArrowRight aria-hidden="true" />
                </Button>
            </section>
        </div>
    );
}

function DeleteConfirmationModal({ open, count = 1, onCancel, onConfirm }) {
    const combo = count > 1;
    return (
        <Dialog open={open} onOpenChange={(next) => !next && onCancel()}>
            <DialogContent
                title={combo ? 'Remove this combo?' : 'Remove this piece?'}
                description={
                    combo
                        ? `All ${count} pieces of the combo will be taken out of your cart. You can add it again any time.`
                        : 'It will be taken out of your cart. You can add it again any time.'
                }
                className="max-w-sm"
            >
                <div className="grid grid-cols-2 gap-2.5">
                    <Button variant="outline" onClick={onCancel}>Keep it</Button>
                    <Button variant="destructive" onClick={onConfirm}>
                        <Trash2 strokeWidth={1.75} aria-hidden="true" />
                        Remove
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

/* =========================================================
   CART PAGE
========================================================= */

const Cart = () => {
    const navigate = useNavigate();

    const {
        cartItems,
        isLoading,
        error,
        deleteCart,
    } = useCart();

    const [
        selectedItems,
        setSelectedItems,
    ] = useState([]);

    const [
        showDeleteModal,
        setShowDeleteModal,
    ] = useState(false);

    const [
        deleteSno,
        setDeleteSno,
    ] = useState(null);

    // Long carts show the first few items and fold the rest, instead of a scroll box.
    const [showAllItems, setShowAllItems] = useState(false);


    /* =====================================================
       CART DATA
    ===================================================== */

    const cartDetails =
        cartItems?.data;

    const productsInCart =
        cartDetails?.products || [];

    /* =====================================================
       SELECTED ITEMS
    ===================================================== */

    const selectedItemsData =
        useMemo(() => {
            return productsInCart.filter(
                (item) =>
                    selectedItems.includes(
                        item.TAGKEY
                    )
            );
        }, [
            productsInCart,
            selectedItems,
        ]);

    /* Singles stay as rows; pieces sharing a ComboId become one combo box. */
    const cartGroups = useMemo(() => {
        const groups = [];
        const combos = new Map();
        productsInCart.forEach((item) => {
            if (item.ComboId == null) {
                groups.push({ type: 'single', key: `p-${item.TAGKEY}`, items: [item] });
                return;
            }
            const id = String(item.ComboId);
            if (!combos.has(id)) {
                const group = { type: 'combo', key: `c-${id}`, name: item.ComboName || item.COMBONAME || '', items: [] };
                combos.set(id, group);
                groups.push(group);
            }
            combos.get(id).items.push(item);
        });
        return groups;
    }, [productsInCart]);

    const isGroupSelected = (group) => group.items.every((item) => selectedItems.includes(item.TAGKEY));

    /* =====================================================
       SELECT ITEM
    ===================================================== */

    const handleSelectItem = (tagKey) => {
        const clickedItem =
            productsInCart.find(
                (item) =>
                    String(item.TAGKEY) ===
                    String(tagKey)
            );

        if (!clickedItem) return;

        /* Normal product */
        if (clickedItem.ComboId == null) {
            setSelectedItems((prev) =>
                prev.includes(tagKey)
                    ? prev.filter(
                        (key) =>
                            key !== tagKey
                    )
                    : [
                        ...prev,
                        tagKey,
                    ]
            );

            return;
        }

        /* Combo */
        const comboId =
            clickedItem.ComboId;

        const comboItems =
            productsInCart.filter(
                (item) =>
                    item.ComboId != null &&
                    String(item.ComboId) ===
                    String(comboId)
            );

        const comboTagKeys =
            comboItems.map(
                (item) =>
                    item.TAGKEY
            );

        const isComboSelected =
            comboTagKeys.every(
                (key) =>
                    selectedItems.includes(
                        key
                    )
            );

        setSelectedItems((prev) => {
            if (isComboSelected) {
                return prev.filter(
                    (key) =>
                        !comboTagKeys.includes(
                            key
                        )
                );
            }

            return [
                ...prev.filter(
                    (key) =>
                        !comboTagKeys.includes(
                            key
                        )
                ),
                ...comboTagKeys,
            ];
        });
    };

    /* =====================================================
       SELECT ALL
    ===================================================== */

    const handleSelectAll = () => {
        if (
            selectedItemsData.length ===
            productsInCart.length
        ) {
            setSelectedItems([]);
            return;
        }

        const allTagKeys =
            productsInCart
                .map(
                    (item) =>
                        item.TAGKEY
                )
                .filter(Boolean);

        setSelectedItems(
            allTagKeys
        );
    };

    /* =====================================================
       TOTALS
    ===================================================== */

    const subtotal =
        useMemo(() => {
            return selectedItemsData.reduce(
                (sum, item) => {
                    const price =
                        Number(
                            item.FinalAmount
                        ) ||
                        Number(
                            item.GrandTotal
                        ) ||
                        0;

                    return sum + price;
                },
                0
            );
        }, [
            selectedItemsData,
        ]);

    const savings = useMemo(
        () => selectedItemsData.reduce((sum, item) => sum + Math.max(0, itemMrp(item) - itemPrice(item)), 0),
        [selectedItemsData]
    );

    const shippingFee = Number(cartDetails?.shipping?.totalAmount) || 0;

    const hasShipping =
        cartDetails?.shipping
            ?.totalAmount != null;

    const totalAmount =
        subtotal + shippingFee;

    /* =====================================================
       AUTO SELECT
    ===================================================== */

    useEffect(() => {
        if (
            productsInCart.length > 0 &&
            selectedItems.length === 0
        ) {
            const allTagKeys =
                productsInCart
                    .map(
                        (item) =>
                            item.TAGKEY
                    )
                    .filter(Boolean);

            setSelectedItems(
                allTagKeys
            );
        }
    }, [
        productsInCart.length,
    ]);

    /* =====================================================
       CHECKOUT
    ===================================================== */

    const handleCheckout = () => {
        if (
            selectedItemsData.length === 0
        ) {
            return;
        }

        const payload = {
            items:
                selectedItemsData.map(
                    (item) => ({
                        productId:
                            item.TAGKEY,

                        itemId:
                            item.ITEMID,

                        tagNo:
                            item.TAGNO,

                        sno:
                            item.SNO,

                        productName:
                            item.ItemName ||
                            item.SUBITEMNAME ||
                            item.ITEMNAME,

                        grossAmount:
                            parseFloat(
                                item.GrossAmount
                            ) || 0,

                        price:
                            parseFloat(
                                item.GrandTotal
                            ) || 0,

                        netWt:
                            parseFloat(
                                item.NETWT
                            ) || 0,

                        grsWt:
                            parseFloat(
                                item.GRSWT
                            ) || 0,

                        imagePath:
                            item.ImagePath
                                ? (() => {
                                    try {
                                        return (
                                            JSON.parse(
                                                item.ImagePath
                                            )[0] ||
                                            ''
                                        );
                                    } catch {
                                        return '';
                                    }
                                })()
                                : '',

                        quantity: 1,

                        gstType:
                            item.GSTType,

                        gstPer:
                            item.GSTPER,

                        gstAmount:
                            item.GSTAmount,

                        ...(item.ComboId && {
                            ComboId:
                                item.ComboId,
                        }),
                    })
                ),

            subtotal,
        };

        navigate(
            '/checkout',
            {
                state: payload,
            }
        );
    };

    /* =====================================================
       DELETE
    ===================================================== */

    const handleDeleteClick = (
        tagKeys
    ) => {
        setDeleteSno(tagKeys);
        setShowDeleteModal(true);
    };

    const confirmDelete = () => {
        const keys = deleteSno || [];
        keys.forEach((key) => deleteCart.mutate(key));

        setShowDeleteModal(false);
        setDeleteSno(null);

        /* Remove from selection immediately */
        setSelectedItems((prev) =>
            prev.filter(
                (key) =>
                    !keys.includes(key)
            )
        );
    };

    const cancelDelete = () => {
        setShowDeleteModal(false);
        setDeleteSno(null);
    };

    /* =====================================================
       LOADING
    ===================================================== */

    if (isLoading) {
        return (
            <SkeletonCartLoading />
        );
    }

    // Mobile verification is enforced by the RequireMobile route guard.

    /* =====================================================
       EMPTY CART
    ===================================================== */

    if (
        productsInCart.length === 0
    ) {
        return (
            <EmptyCart
                error={error}
                onContinueShopping={() =>
                    navigate(
                        '/products-page'
                    )
                }
            />
        );
    }

    /* =====================================================
       MAIN PAGE
    ===================================================== */

    const allSelected = productsInCart.length > 0 && selectedItemsData.length === productsInCart.length;
    const someSelected = selectedItemsData.length > 0 && !allSelected;
    const selectable = cartGroups.length > 1;
    const selectedGroupCount = cartGroups.filter(isGroupSelected).length;
    const PREVIEW_COUNT = 4;
    const foldable = cartGroups.length > PREVIEW_COUNT + 1;
    const visibleGroups = foldable && !showAllItems ? cartGroups.slice(0, PREVIEW_COUNT) : cartGroups;
    const hiddenCount = cartGroups.length - PREVIEW_COUNT;

    return (
        <div className="min-h-screen bg-primary-subtle/40 px-3 pt-5 pb-28 sm:px-6 sm:pt-8 lg:pb-12">
            <div className="mx-auto max-w-6xl space-y-5">
                <CartHeader itemCount={productsInCart.length} />

                <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
                    <section className={cn(card, 'overflow-hidden')} aria-label="Cart items">
                        <div className="flex items-center justify-between gap-3 border-b border-black/[0.06] px-4 py-3 sm:px-5">
                            {selectable ? (
                                <div className="flex items-center gap-2.5">
                                    <SelectMark checked={allSelected} mixed={someSelected} onToggle={handleSelectAll} label="Select all items" />
                                    <button type="button" onClick={handleSelectAll} className="cursor-pointer bg-transparent p-0 text-sm font-semibold text-black">
                                        Select all
                                    </button>
                                </div>
                            ) : (
                                <p className="m-0 text-sm font-semibold text-black">Items</p>
                            )}
                            <p className="m-0 text-xs font-normal text-black">
                                {formatNumber(selectedGroupCount, 0)} of {formatNumber(cartGroups.length, 0)} selected
                            </p>
                        </div>

                        <ul className="m-0 list-none divide-y divide-black/[0.06] p-0">
                            {visibleGroups.map((group) =>
                                group.type === 'combo' ? (
                                    <ComboCartGroup
                                        key={group.key}
                                        group={group}
                                        onRemove={handleDeleteClick}
                                        onSelect={handleSelectItem}
                                        isSelected={isGroupSelected(group)}
                                        selectable={selectable}
                                    />
                                ) : (
                                    <CartItem
                                        key={group.key}
                                        item={group.items[0]}
                                        onRemove={handleDeleteClick}
                                        onSelect={handleSelectItem}
                                        isSelected={isGroupSelected(group)}
                                        selectable={selectable}
                                    />
                                )
                            )}
                        </ul>

                        {foldable && (
                            <div className="border-t border-black/[0.06] px-4 py-3 sm:px-5">
                                <button
                                    type="button"
                                    aria-expanded={showAllItems}
                                    onClick={() => setShowAllItems((open) => !open)}
                                    className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-control border border-dashed border-black/15 bg-white py-2.5 text-xs font-semibold text-black transition-colors hover:border-primary hover:bg-primary-subtle/50"
                                >
                                    {showAllItems
                                        ? 'Show fewer items'
                                        : `Show ${formatNumber(hiddenCount, 0)} more ${hiddenCount === 1 ? 'item' : 'items'}`}
                                    <ChevronDown className={cn('size-3.5 transition-transform duration-200', showAllItems && 'rotate-180')} strokeWidth={2} aria-hidden="true" />
                                </button>
                            </div>
                        )}

                        <p className="m-0 flex items-center gap-2 border-t border-black/[0.06] bg-primary-subtle/40 px-4 py-3 text-xs font-normal text-black sm:px-5">
                            <Clock3 className="size-3.5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
                            Only selected items go to checkout. A combo is chosen and removed as one set.
                        </p>
                    </section>

                    <div className="lg:sticky lg:top-[8.5rem]">
                        <OrderSummary
                            selectedCount={selectedItemsData.length}
                            subtotal={subtotal}
                            savings={savings}
                            shippingFee={shippingFee}
                            hasShipping={hasShipping}
                            totalAmount={totalAmount}
                            onCheckout={handleCheckout}
                        />
                    </div>
                </div>
            </div>

            {/* Phone checkout bar */}
            <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-black/[0.06] bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.2)] backdrop-blur lg:hidden">
                <div className="mr-auto">
                    <p className="m-0 text-xs font-normal text-black">{hasShipping ? 'Total' : 'Subtotal'} · {formatNumber(selectedItemsData.length, 0)} selected</p>
                    <p className="m-0 text-base font-semibold tabular-nums text-black">{formatCurrency(hasShipping ? totalAmount : subtotal)}</p>
                </div>
                <Button disabled={selectedItemsData.length === 0} onClick={handleCheckout}>
                    <LockKeyhole strokeWidth={1.75} aria-hidden="true" />
                    Checkout
                </Button>
            </div>

            <DeleteConfirmationModal open={showDeleteModal} count={deleteSno?.length ?? 1} onCancel={cancelDelete} onConfirm={confirmDelete} />
        </div>
    );
};

export default Cart;
