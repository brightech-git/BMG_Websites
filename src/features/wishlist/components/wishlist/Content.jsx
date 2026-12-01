import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BadgePercent, Heart, Search, ShoppingBag, ShoppingCart, Sparkles, Trash2, X } from "lucide-react";
import { Button, buttonVariants, Dialog, DialogContent, PremiumIcon, Select, ShineBadge } from "@/components/ui";
import { cn } from "@/lib/utils";
import { useFavorites } from "../../hooks/favorites/useFavoritesQuery";
import { useCart } from "../../../cart/hooks/cart/useCartQuery";
import { getProductImages } from "../../../../utils/getProductImages";
import { formatCurrency, formatNumber, formatWeight } from "../../../../utils/index.js";
import fallbackImage from "../../../../assets/icons/silverIcon.png";

const card = "rounded-card border border-black/[0.06] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]";
const grid = "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4";

const SORT_OPTIONS = [
  { value: "recent", label: "Recently saved" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "weight-desc", label: "Weight: heaviest first" },
  { value: "offer", label: "Best offers first" },
];

const itemName = (item) => (item.SUBITEMNAME || item.ItemName || item.ITEMNAME || "Jewellery").toLowerCase();
const itemCategory = (item) => (item.ITEMNAME || item.SUBITEMNAME || "").trim().toLowerCase();
const itemPrice = (item) => Number(item.FinalAmount) || Number(item.GrandTotal) || Number(item.RATE) || 0;
const itemMrp = (item) => Number(item.GrandTotal) || 0;
const itemOff = (item) => {
  const price = itemPrice(item);
  const mrp = itemMrp(item);
  return mrp > price && mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
};

function sortItems(items, sortBy) {
  const list = [...items];
  if (sortBy === "price-asc") return list.sort((a, b) => itemPrice(a) - itemPrice(b));
  if (sortBy === "price-desc") return list.sort((a, b) => itemPrice(b) - itemPrice(a));
  if (sortBy === "weight-desc") return list.sort((a, b) => (Number(b.NETWT) || 0) - (Number(a.NETWT) || 0));
  if (sortBy === "offer") return list.sort((a, b) => itemOff(b) - itemOff(a));
  return list;
}

function Stat({ label, value, tone = "default" }) {
  return (
    <div className="min-w-0 rounded-xl border border-black/[0.06] bg-white/80 px-3 py-2 backdrop-blur">
      <p className="m-0 text-xs font-normal text-black">{label}</p>
      <p className={cn("m-0 truncate text-sm font-semibold tabular-nums", tone === "success" ? "text-success" : "text-black")}>{value}</p>
    </div>
  );
}

function WishlistHero({ count, totalValue, inCartCount, offerCount, onMoveAll, movingAll, movableCount }) {
  return (
    <section className={cn(card, "relative overflow-hidden")}>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-[color-mix(in_srgb,var(--color-primary)_55%,white)] to-primary" />
      <span aria-hidden="true" className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-primary)_16%,transparent),transparent_70%)]" />
      <div className="relative flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <PremiumIcon icon={Heart} size="lg" />
          <div>
            <h1 id="wishlist-title" className="m-0 text-base font-semibold text-black">Your wishlist</h1>
            <p className="m-0 text-xs font-normal text-black">
              {formatNumber(count, 0)} {count === 1 ? "piece" : "pieces"} saved for later
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 lg:min-w-[22rem]">
          <Stat label="Total value" value={formatCurrency(totalValue)} />
          <Stat label="In your cart" value={formatNumber(inCartCount, 0)} />
          <Stat label="On offer" value={formatNumber(offerCount, 0)} tone={offerCount > 0 ? "success" : "default"} />
        </div>

        {movableCount > 0 && (
          <Button onClick={onMoveAll} disabled={movingAll} className="w-full lg:w-auto">
            <ShoppingCart strokeWidth={1.75} aria-hidden="true" />
            {movingAll ? "Moving…" : `Move all to cart (${formatNumber(movableCount, 0)})`}
          </Button>
        )}
      </div>
    </section>
  );
}

function Toolbar({ query, onQuery, categories, category, onCategory, sortBy, onSort, shown, total }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search your wishlist</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-black/45" strokeWidth={1.75} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search saved pieces"
            className="h-10 w-full rounded-full border border-black/10 bg-white pr-10 pl-10 text-sm font-normal text-black shadow-[inset_0_1px_2px_rgb(0_0_0/0.04)] outline-none placeholder:text-black/40 focus:border-primary focus:ring-3 focus:ring-primary/15 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-black hover:bg-primary-subtle"
            >
              <X className="size-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </label>
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <p className="m-0 text-xs font-normal whitespace-nowrap text-black" aria-live="polite">
            {formatNumber(shown, 0)} of {formatNumber(total, 0)}
          </p>
          <label htmlFor="wishlist-sort" className="sr-only">Sort wishlist</label>
          <Select id="wishlist-sort" size="sm" className="w-48 bg-white sm:w-52" options={SORT_OPTIONS} value={sortBy} onValueChange={onSort} />
        </div>
      </div>

      {categories.length > 1 && (
        <div className="thin-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter by category">
          {[{ value: "", label: "All", count: total }, ...categories].map(({ value, label, count }) => {
            const active = category === value;
            return (
              <button
                key={value || "all"}
                type="button"
                aria-pressed={active}
                onClick={() => onCategory(value)}
                className={cn(
                  "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold capitalize transition-all duration-200",
                  active
                    ? "bg-[linear-gradient(145deg,color-mix(in_srgb,var(--color-primary)_75%,white),var(--color-primary))] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_6px_14px_-8px_var(--color-primary)]"
                    : "bg-white text-black ring-1 ring-black/10 hover:ring-primary"
                )}
              >
                {label}
                <span className={cn("rounded-full px-1.5 text-[0.625rem]", active ? "bg-white/25" : "bg-primary-subtle")}>{count}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function WishlistItem({ item, inCart, onRemove, onMove }) {
  const [moving, setMoving] = useState(false);
  const name = itemName(item);
  const productUrl = `/products-page/${item.TAGKEY}`;
  const [image, hoverImage] = getProductImages(item.ImagePath, fallbackImage);
  const weight = Number(item.NETWT);
  const price = itemPrice(item);
  const mrp = itemMrp(item);
  const off = itemOff(item);

  async function moveItem() {
    setMoving(true);
    try {
      await onMove(item);
    } finally {
      setMoving(false);
    }
  }

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18 } }}
      transition={{ type: "spring", stiffness: 380, damping: 32 }}
      className="group relative flex min-w-0 flex-col rounded-card border border-black/[0.06] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_color-mix(in_srgb,var(--color-primary)_60%,transparent)]"
    >
      <Link to={productUrl} className="relative block overflow-hidden rounded-t-card bg-primary-subtle/50">
        <img
          src={image}
          alt={name}
          loading="lazy"
          className={cn(
            "aspect-square w-full object-cover transition-all duration-500 motion-safe:group-hover:scale-105",
            hoverImage && "group-hover:opacity-0"
          )}
        />
        {hoverImage && (
          <img src={hoverImage} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        )}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/10 to-transparent" />
      </Link>

      <div className="absolute top-2 left-2 flex flex-col items-start gap-1.5">
        {off > 0 && (
          <ShineBadge tone="brand" icon={BadgePercent} blink className="h-5 px-2 text-[0.625rem]">
            {off}% off
          </ShineBadge>
        )}
        {inCart && (
          <ShineBadge tone="green" icon={ShoppingBag} className="h-5 px-2 text-[0.625rem]">
            In cart
          </ShineBadge>
        )}
      </div>

      <button
        type="button"
        aria-label={`Remove ${name} from wishlist`}
        disabled={moving}
        onClick={() => onRemove(item)}
        className="group/heart absolute top-2 right-2 grid size-9 cursor-pointer place-items-center rounded-full bg-white/85 text-primary shadow-[0_4px_12px_-6px_rgb(0_0_0/0.35)] ring-1 ring-black/[0.06] backdrop-blur transition-transform hover:scale-110 disabled:opacity-50"
      >
        <Heart className="size-4 fill-current transition-opacity group-hover/heart:opacity-0" strokeWidth={1.75} aria-hidden="true" />
        <Trash2 className="absolute size-4 text-destructive opacity-0 transition-opacity group-hover/heart:opacity-100" strokeWidth={1.75} aria-hidden="true" />
      </button>

      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-3.5">
        <h2 className="m-0 text-sm font-semibold text-black capitalize">
          <Link to={productUrl} className="line-clamp-2 break-words text-black no-underline hover:text-primary">{name}</Link>
        </h2>
        {weight > 0 && <p className="m-0 text-xs font-normal text-black">{formatWeight(weight)} · 92.5 silver</p>}
        <div className="mt-auto flex flex-wrap items-baseline gap-x-1.5 pt-1.5">
          <span className="text-sm font-semibold tabular-nums text-black">{formatCurrency(price)}</span>
          {off > 0 && <del className="text-xs font-normal tabular-nums text-black/45">{formatCurrency(mrp)}</del>}
        </div>
        {inCart ? (
          <Link to="/cart" className={cn(buttonVariants({ variant: "outline", size: "sm", glass: true }), "mt-2 w-full no-underline")}>
            View in cart
            <ArrowRight aria-hidden="true" />
          </Link>
        ) : (
          <Button size="sm" className="mt-2 w-full" disabled={moving} onClick={moveItem}>
            <ShoppingBag strokeWidth={1.75} aria-hidden="true" />
            {moving ? "Adding…" : "Move to cart"}
          </Button>
        )}
      </div>
    </motion.li>
  );
}

function SkeletonGrid() {
  return (
    <div className={grid} aria-hidden="true">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className={cn(card, "overflow-hidden motion-safe:animate-pulse")}>
          <div className="aspect-square bg-primary-subtle" />
          <div className="space-y-2.5 p-3.5">
            <div className="h-3 w-3/4 rounded-full bg-primary-subtle" />
            <div className="h-3 w-1/3 rounded-full bg-primary-subtle" />
            <div className="h-9 rounded-control bg-primary-subtle/60" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyWishlist({ error }) {
  return (
    <div className={cn(card, "mx-auto max-w-md px-6 py-12 text-center")}>
      <PremiumIcon icon={error ? Heart : Sparkles} size="lg" className="mx-auto" />
      <h2 className="m-0 mt-4 text-base font-semibold text-black">{error ? "Wishlist unavailable" : "Your wishlist is empty"}</h2>
      <p className="m-0 mt-1 text-sm font-normal text-black">
        {error ? "Please try again in a moment." : "Tap the heart on any piece you love and it will wait for you here."}
      </p>
      <Link to="/products-page" className={cn(buttonVariants({ glass: true }), "mt-6 no-underline")}>
        Browse jewellery
        <ArrowRight aria-hidden="true" />
      </Link>
    </div>
  );
}

function RemoveDialog({ item, onCancel, onConfirm }) {
  return (
    <Dialog open={!!item} onOpenChange={(next) => !next && onCancel()}>
      <DialogContent
        title="Remove from wishlist?"
        description={item ? `${itemName(item).replace(/\b\w/g, (c) => c.toUpperCase())} will no longer be saved. You can heart it again any time.` : ""}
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

export default function Wishlist() {
  const { favorites, isLoading, error, removeFavorite } = useFavorites();
  const { cartItems, addToCartHandler } = useCart();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [pendingRemove, setPendingRemove] = useState(null);
  const [movingAll, setMovingAll] = useState(false);

  const cartKeys = useMemo(
    () => new Set((cartItems?.data?.products ?? []).map((item) => String(item.TAGKEY))),
    [cartItems]
  );

  const categories = useMemo(() => {
    const counts = new Map();
    favorites.forEach((item) => {
      const key = itemCategory(item);
      if (key) counts.set(key, (counts.get(key) || 0) + 1);
    });
    return [...counts].map(([value, count]) => ({ value, label: value, count }));
  }, [favorites]);

  // A category that no longer exists (its last piece was removed) falls back to All.
  const activeCategory = categories.some((c) => c.value === category) ? category : "";

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = favorites.filter(
      (item) =>
        (!activeCategory || itemCategory(item) === activeCategory) &&
        (!needle || `${itemName(item)} ${item.TAGNO ?? ""}`.toLowerCase().includes(needle))
    );
    return sortItems(filtered, sortBy);
  }, [favorites, query, activeCategory, sortBy]);

  const totalValue = favorites.reduce((sum, item) => sum + itemPrice(item), 0);
  const inCartCount = favorites.filter((item) => cartKeys.has(String(item.TAGKEY))).length;
  const offerCount = favorites.filter((item) => itemOff(item) > 0).length;
  const movable = favorites.filter((item) => !cartKeys.has(String(item.TAGKEY)));

  async function move(item) {
    await addToCartHandler(item, () => removeFavorite(item.TAGKEY));
  }

  async function moveAll() {
    setMovingAll(true);
    try {
      for (const item of movable) {
        await move(item);
      }
    } finally {
      setMovingAll(false);
    }
  }

  function confirmRemove() {
    if (pendingRemove) removeFavorite(pendingRemove.TAGKEY);
    setPendingRemove(null);
  }

  return (
    <section aria-labelledby="wishlist-title" aria-busy={isLoading} className="min-h-[60vh] bg-primary-subtle/40 px-3 py-5 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl space-y-5">
        {isLoading ? (
          <SkeletonGrid />
        ) : favorites.length === 0 ? (
          <EmptyWishlist error={error} />
        ) : (
          <>
            <WishlistHero
              count={favorites.length}
              totalValue={totalValue}
              inCartCount={inCartCount}
              offerCount={offerCount}
              movableCount={movable.length}
              movingAll={movingAll}
              onMoveAll={moveAll}
            />
{/* 
            <Toolbar
              query={query}
              onQuery={setQuery}
              categories={categories}
              category={activeCategory}
              onCategory={setCategory}
              sortBy={sortBy}
              onSort={setSortBy}
              shown={visible.length}
              total={favorites.length}
            /> */}

            {visible.length > 0 ? (
              <motion.ul layout className={cn(grid, "m-0 list-none p-0")}>
                <AnimatePresence mode="popLayout" initial={false}>
                  {visible.map((item) => (
                    <WishlistItem
                      key={item.TAGKEY}
                      item={item}
                      inCart={cartKeys.has(String(item.TAGKEY))}
                      onRemove={setPendingRemove}
                      onMove={move}
                    />
                  ))}
                </AnimatePresence>
              </motion.ul>
            ) : (
              <div className={cn(card, "px-6 py-10 text-center")}>
                <p className="m-0 text-sm font-semibold text-black">No saved pieces match</p>
                <p className="m-0 mt-1 text-xs font-normal text-black">Try another word or category.</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setQuery("");
                    setCategory("");
                  }}
                >
                  Clear search
                </Button>
              </div>
            )}

            <p className="m-0 text-center text-xs font-normal text-black">
              Prices follow today&apos;s silver rate and may change before you check out.
            </p>
          </>
        )}
      </div>

      <RemoveDialog item={pendingRemove} onCancel={() => setPendingRemove(null)} onConfirm={confirmRemove} />
    </section>
  );
}
