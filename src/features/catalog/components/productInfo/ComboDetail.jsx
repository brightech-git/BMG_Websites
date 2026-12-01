import { useState } from "react";
import { ArrowRight, Layers, LockKeyhole, PackageCheck, RotateCcw, ShoppingBag, Weight, Zap, BadgePercent, Scale, Gem } from "lucide-react";
import { Button, DefaultBadge, PremiumIcon, ShineBadge } from "@/components/ui";
import { cn } from "@/lib/utils";
import { formatCurrency, formatNumber, formatWeight } from "../../../../utils/index.js";
import ImageGallery from "./ImageGallery";

/* ---------- combo item helpers (API sends camelCase or UPPERCASE keys) ---------- */

function itemImages(item, encode) {
  if (Array.isArray(item.images)) return item.images.filter(Boolean).map(encode);
  if (Array.isArray(item.ImagePath)) return item.ImagePath.filter(Boolean).map(encode);
  if (typeof item.ImagePath === "string" && item.ImagePath) {
    try {
      const parsed = JSON.parse(item.ImagePath);
      return (Array.isArray(parsed) ? parsed : [parsed]).filter(Boolean).map(encode);
    } catch {
      return [encode(item.ImagePath)];
    }
  }
  return [];
}

const itemName = (item) =>
  (item.subItemName || item.SUBITEMNAME || item.itemName || item.ITEMNAME || item.ItemName || "Jewellery piece").toLowerCase();
const itemPrice = (item) => Number(item.finalAmount || item.FinalAmount || item.grandTotal || 0);
const itemNetWt = (item) => Number(item.netWt || item.NETWT || 0);
const itemGrossWt = (item) => Number(item.grsWt || item.GRSWT || 0);
const itemPurity = (item) => item.purity || item.PURITY || item.NEWPURITY || "";
const itemTagKey = (item) => item.tagKey || item.TAGKEY;

/**
 * Combo detail: same layout as a single piece.
 * Left: the pieces in the combo listed top to bottom; choosing one shows its photos.
 * Right: combo name, combo price and savings, what's included, then the shared
 * delivery and promise cards.
 */
export default function ComboDetail({
  product,
  getEncodedImageUrl,
  navigate,
  onAddToCart,
  onBuyNow,
  cartSuccess,
  cartLoading,
  isInCart,
  cartCount = 0,
  discount = 0,
  galleryActions,
  deliveryCard,
  promiseCard,
}) {
  const items = product?.ComboItems || product?.Combo?.items || [];
  const [selected, setSelected] = useState(0);
  const active = items[Math.min(selected, Math.max(items.length - 1, 0))];

  const comboName = product?.ComboName || product?.Combo?.comboName || "Jewellery combo";
  const comboPrice = Number(product?.ComboPrice || product?.Combo?.comboPrice || product?.FinalAmount || 0);
  const piecesTotal = items.reduce((sum, item) => sum + itemPrice(item), 0);
  const savings = Math.max(0, piecesTotal - comboPrice);
  const offPercent = discount > 0 ? Math.round(discount) : piecesTotal > 0 ? Math.round((savings / piecesTotal) * 100) : 0;
  const totalNet = items.reduce((sum, item) => sum + itemNetWt(item), 0);
  const totalGross = items.reduce((sum, item) => sum + itemGrossWt(item), 0);

  const activeImages = active ? itemImages(active, getEncodedImageUrl) : [];

  return (
    <section className="grid items-start gap-5 lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] xl:gap-14">
      {/* ---------- Gallery: pieces rail + chosen piece's photos ---------- */}
      <div className="relative min-w-0 rounded-card border border-black/[0.06] bg-white p-2.5 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:p-3 lg:sticky lg:top-[8.5rem]">
        <div className="flex flex-col gap-3 sm:flex-row">
          {/* Pieces rail: horizontal on phones, vertical on larger screens */}
          <ul
            aria-label="Pieces in this combo"
            className="thin-scrollbar m-0 flex list-none gap-2 overflow-x-auto p-0.5 sm:max-h-[34rem] sm:w-[5.5rem] sm:shrink-0 sm:flex-col sm:overflow-x-visible sm:overflow-y-auto"
          >
            {items.map((item, index) => {
              const thumb = itemImages(item, getEncodedImageUrl)[0];
              const isActive = index === selected;
              return (
                <li key={itemTagKey(item) || index} className="shrink-0">
                  <button
                    type="button"
                    aria-pressed={isActive}
                    aria-label={`Show ${itemName(item)}`}
                    onClick={() => setSelected(index)}
                    className={cn(
                      "group relative flex w-[4.5rem] cursor-pointer flex-col items-stretch gap-1 rounded-xl border-2 bg-white p-1 text-left transition-colors sm:w-full",
                      isActive ? "border-primary shadow-[0_8px_18px_-12px_var(--color-primary)]" : "border-transparent hover:border-primary/30"
                    )}
                  >
                    <span className="relative block aspect-square overflow-hidden rounded-lg bg-black/[0.04]">
                      {thumb && <img src={thumb} alt="" loading="lazy" className="size-full object-cover" />}
                      <span
                        className={cn(
                          "absolute top-1 left-1 grid size-5 place-items-center rounded-full text-[0.625rem] font-semibold",
                          isActive ? "bg-primary text-white" : "bg-white/90 text-black"
                        )}
                      >
                        {index + 1}
                      </span>
                    </span>
                    <span className="block truncate px-0.5 text-[0.625rem] font-medium text-black capitalize">{itemName(item)}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Chosen piece */}
          <div className="min-w-0 flex-1">
            {activeImages.length > 0 ? (
              <ImageGallery
                key={selected}
                label={active ? itemName(active) : comboName}
                images={activeImages.map((img) => ({ img }))}
                badges={{ discountPercentage: offPercent }}
                actions={galleryActions}
              />
            ) : (
              <div className="grid aspect-square place-items-center rounded-2xl bg-black/[0.03] text-sm text-black">No photos for this piece</div>
            )}

           
          </div>
        </div>
      </div>

      {/* ---------- Details ---------- */}
      <div className="min-w-0 space-y-4">
        <div className="relative rounded-card border border-black/[0.06] bg-white p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_24px_48px_-36px_rgb(0_0_0/0.35)] sm:p-6">
          <DefaultBadge variant="ribbon" label="Combo" icon={Layers} blink />
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 rounded-t-card bg-gradient-to-r from-primary via-[color-mix(in_srgb,var(--color-primary)_55%,white)] to-primary" />

          <p className="m-0 mb-1.5 inline-flex items-center gap-1.5 text-[0.6875rem] font-semibold tracking-[0.22em] text-primary uppercase">
            <Layers className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            Combo of {items.length} pieces
          </p>
          <h1 className="m-0 pr-24 text-2xl leading-tight font-semibold tracking-tight break-words text-black capitalize sm:text-[1.75rem]">
            {comboName.toLowerCase()}
          </h1>

          <div className="my-5 h-px bg-[linear-gradient(90deg,transparent,rgb(0_0_0/0.1),transparent)]" />

          <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
            <span className="text-[2rem] leading-none font-semibold tracking-tight tabular-nums text-black sm:text-4xl">
              {formatCurrency(comboPrice)}
            </span>
            {piecesTotal > comboPrice && (
              <del className="pb-0.5 text-base font-normal tabular-nums text-black/45">{formatCurrency(piecesTotal)}</del>
            )}
            {offPercent > 0 && (
              <ShineBadge tone="green" blink className="mb-0.5">{formatNumber(offPercent, 0)}% off</ShineBadge>
            )}
          </div>
          <p className="m-0 mt-1.5 text-xs font-normal text-black">Combo price, inclusive of all taxes</p>

          {savings > 0 && (
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-primary/15 bg-[linear-gradient(110deg,color-mix(in_srgb,var(--color-primary)_10%,white),white_60%)] px-3.5 py-3">
              <PremiumIcon icon={BadgePercent} size="sm" className="motion-safe:animate-blink" />
              <p className="m-0 text-sm font-normal text-black">
                You save <strong className="font-semibold">{formatCurrency(savings)}</strong> by buying the set together
              </p>
            </div>
          )}

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Button size="lg" variant="outline" onClick={onBuyNow} className="w-full">
              <Zap strokeWidth={1.75} aria-hidden="true" />
              Buy now
            </Button>
            {isInCart || cartSuccess ? (
              <Button size="lg" onClick={() => navigate("/cart")} className="group w-full">
                <ShoppingBag strokeWidth={1.75} aria-hidden="true" />
                View cart{cartCount > 0 ? ` (${cartCount})` : ""}
                <ArrowRight className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Button>
            ) : (
              <Button size="lg" onClick={onAddToCart} loading={cartLoading} className="w-full">
                <ShoppingBag strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden sm:inline">Add combo to cart</span>
                <span className="sm:hidden">Add to cart</span>
              </Button>
            )}
          </div>

          <ul className="m-0 mt-4 grid list-none grid-cols-3 gap-2 p-0 text-center">
            {[
              { icon: LockKeyhole, label: "Secure checkout" },
              { icon: PackageCheck, label: "Insured delivery" },
              { icon: RotateCcw, label: "Easy returns" },
            ].map(({ icon: TrustIcon, label }) => (
              <li key={label} className="flex flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium text-black sm:flex-row sm:gap-1.5 sm:text-xs">
                <TrustIcon className="size-3.5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* What's included */}
        <div className="overflow-hidden rounded-card border border-black/[0.06] bg-white">
          <div className="flex items-center gap-3 border-b border-black/[0.06] px-5 py-4 sm:px-6">
            <PremiumIcon icon={Gem} tone="silver" size="sm" />
            <h2 className="m-0 flex-1 text-base font-semibold text-black">What's in this combo</h2>
            <span className="text-xs font-normal text-black">{items.length} pieces</span>
          </div>
          <ul className="m-0 list-none divide-y divide-black/[0.06] p-0">
            {items.map((item, index) => {
              const thumb = itemImages(item, getEncodedImageUrl)[0];
              const isActive = index === selected;
              return (
                <li key={itemTagKey(item) || index}>
                  <button
                    type="button"
                    onClick={() => setSelected(index)}
                    aria-pressed={isActive}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-3 bg-transparent px-5 py-3 text-left transition-colors sm:px-6",
                      isActive ? "bg-primary-subtle/60" : "hover:bg-primary-subtle/30"
                    )}
                  >
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-black/[0.06] bg-black/[0.03]">
                      {thumb && <img src={thumb} alt="" loading="lazy" className="size-full object-cover" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-black capitalize">{itemName(item)}</span>
                      <span className="block text-xs font-normal text-black">
                        {[itemNetWt(item) > 0 && formatWeight(itemNetWt(item)), itemPurity(item) && `${itemPurity(item)}% silver`].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-sm font-semibold tabular-nums text-black">{formatCurrency(itemPrice(item))}</span>
                      <span className="block text-[0.625rem] font-normal text-black">if bought alone</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <dl className="m-0 grid grid-cols-3 gap-2 border-t border-black/[0.06] bg-[linear-gradient(180deg,white,var(--color-primary-subtle))] px-5 py-4 sm:px-6">
            {[
              { icon: Weight, label: "Net weight", value: totalNet > 0 && formatWeight(totalNet) },
              { icon: Scale, label: "Gross weight", value: totalGross > 0 && formatWeight(totalGross) },
              { icon: ShoppingBag, label: "Pieces total", value: piecesTotal > 0 && formatCurrency(piecesTotal) },
            ]
              .filter(({ value }) => value)
              .map(({ icon: StatIcon, label, value }) => (
                <div key={label} className="flex min-w-0 flex-col items-center gap-1.5 text-center">
                  <PremiumIcon icon={StatIcon} tone="silver" size="sm" />
                  <dt className="text-[0.625rem] font-semibold tracking-[0.12em] text-black uppercase">{label}</dt>
                  <dd className="m-0 text-sm font-semibold tabular-nums text-black">{value}</dd>
                </div>
              ))}
          </dl>
        </div>

        {deliveryCard}
        {promiseCard}
      </div>
    </section>
  );
}
