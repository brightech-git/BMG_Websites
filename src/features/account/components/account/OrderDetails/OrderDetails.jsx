import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  ArrowRight,
  Ban,
  Banknote,
  Box,
  ChevronDown,
  Copy,
  CreditCard,
  Headset,
  Info,
  Layers,
  MapPin,
  PackageOpen,
  Phone,
  Receipt,
  RotateCcw,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react';

import { Button, Dialog, DialogContent, PremiumIcon, ShineBadge, Textarea } from '@/components/ui';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import TrackOrderModal from '../../../../../components/wrapper/TrackOrderModal';
import HorizontalTimeline from '../../../../../components/ui/HorizontalTimeLine';
import { ORDER_STATUS_MASTER } from '../../../../orders/constants/orderStatusMaster';
import { useCreateReOrder } from '../../../../orders/hooks/order/useReorder';
import { useCancelOrder } from '../../../../orders/hooks/order/useOrderMutation';
import { useTrackingById, useOrderStatusMaster } from '../../../../orders/hooks/order/useOrderTracking';
import { getImage } from '../../../../../utils/getProductImages';
import { formatCurrency } from '../../../../../utils/index.js';

/* =========================================================
   HELPERS
========================================================= */

const safeNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const STATUS_LABELS = {
  PENDING: 'Pending',
  PLACED: 'Order placed',
  IN_PROCESSING: 'Processing',
  PROCESSING: 'Processing',
  PACKED: 'Packed',
  SHIPPED: 'Shipped',
  SHIPPING: 'Shipping',
  Booked: 'Booked',
  OUT_FOR_DELIVERY: 'Out for delivery',
  IN_TRANSIT: 'In transit',
  DELIVERED: 'Delivered',
  DELIVERY_FAILED: 'Delivery failed',
  CANCELLED: 'Cancelled',
};

const getStatusLabel = (status) => STATUS_LABELS[status] || status || 'Unknown';

// Status dot colour: green when done, red when it went wrong, brand while in progress.
const statusTone = (status) => {
  if (status === 'DELIVERED') return 'bg-success';
  if (status === 'CANCELLED' || status === 'DELIVERY_FAILED') return 'bg-destructive';
  return 'bg-primary';
};

const weight = (value) => (value != null && value !== '' ? `${Number(value).toFixed(3)} g` : null);

const card = 'rounded-card border border-black/[0.06] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

/* =========================================================
   BUILDING BLOCKS
========================================================= */

function Section({ icon, title, description, action, children, className, bodyClassName }) {
  return (
    <section className={cn(card, 'overflow-hidden', className)}>
      <header className="flex items-center justify-between gap-3 border-b border-black/[0.06] px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <PremiumIcon icon={icon} tone="silver" size="sm" />
          <div className="min-w-0">
            <h2 className="m-0 text-sm font-semibold text-black">{title}</h2>
            {description && <p className="m-0 text-xs font-normal text-black">{description}</p>}
          </div>
        </div>
        {action}
      </header>
      <div className={cn('p-4 sm:p-5', bodyClassName)}>{children}</div>
    </section>
  );
}

function StatusPill({ status, className }) {
  return (
    <span className={cn('inline-flex h-7 items-center gap-2 rounded-full bg-white px-3 text-xs font-semibold text-black ring-1 ring-black/10', className)}>
      <span className={cn('size-2 rounded-full motion-safe:animate-pulse', statusTone(status))} aria-hidden="true" />
      {getStatusLabel(status)}
    </span>
  );
}

function Row({ label, children, strong }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <dt className="font-normal text-black">{label}</dt>
      <dd className={cn('m-0 tabular-nums text-black', strong ? 'font-semibold' : 'font-normal')}>{children}</dd>
    </div>
  );
}

function ProductImage({ item, className }) {
  return (
    <span className={cn('grid shrink-0 place-items-center overflow-hidden rounded-xl border border-black/[0.06] bg-primary-subtle/50', className)}>
      {item.image_path ? (
        <img src={getImage(item.image_path)} alt={item.product_name} loading="lazy" className="size-full object-cover" />
      ) : (
        <Box className="size-6 text-black/30" strokeWidth={1.5} aria-hidden="true" />
      )}
    </span>
  );
}

function ItemMeta({ item }) {
  const parts = [weight(item.net_wt), item.tagno && `Tag ${item.tagno}`, item.gst_per && `GST ${item.gst_per}`, `Qty ${item.quantity || 1}`].filter(Boolean);
  return <p className="m-0 mt-1 text-xs font-normal text-black">{parts.join(' · ')}</p>;
}

/* =========================================================
   HERO
========================================================= */

function OrderHero({ orderId, status, total, products, paymentMode, shippingFee, onTrack, canCancel, onCancel, isCancelling }) {
  const copyId = () => {
    navigator.clipboard?.writeText(String(orderId)).then(
      () => toast.success('Order ID copied'),
      () => {}
    );
  };

  const stats = [
    { label: 'Order total', value: formatCurrency(total) },
    { label: 'Products', value: products || 0 },
    { label: 'Shipping', value: shippingFee === 0 ? 'Free' : formatCurrency(shippingFee) },
    { label: 'Payment', value: paymentMode },
  ];

  return (
    <section className="relative overflow-hidden rounded-card bg-[linear-gradient(135deg,#FFF_0%,#EEE_60%,color-mix(in_srgb,var(--color-white)_45%,#FFF)_135%)] p-3 text-black sm:p-4">
    
      <div className="relative flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <p className="m-0 text-xs font-semibold tracking-[0.18em] text-black uppercase">Order details</p>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="m-0 font-mono text-lg font-semibold break-all text-black sm:text-xl">#{orderId}</h1>
            <button
              type="button"
              onClick={copyId}
              aria-label="Copy order ID"
              className="grid size-8 cursor-pointer place-items-center rounded-full bg-white/10 text-black transition-colors hover:bg-white/20"
            >
              <Copy className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <StatusPill status={status} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {canCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isCancelling}
              className={cn(buttonVariants({ variant: 'glass', size: 'sm', glass: true }), 'text-black disabled:opacity-60')}
            >
              <Ban aria-hidden="true" />
              {isCancelling ? 'Cancelling…' : 'Cancel order'}
            </button>
          )}
          <button type="button" onClick={onTrack} className={cn(buttonVariants({ size: 'sm', glass: true }))}>
            <Truck aria-hidden="true" />
            Track order
          </button>
        </div>
      </div>

      <dl className="relative m-0 mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map(({ label, value }) => (
          <div key={label} className="rounded-xl bg-black/[0.08] px-3.5 py-2.5 ring-1 ring-white/10 backdrop-blur">
            <dt className="text-xs font-normal text-black">{label}</dt>
            <dd className="m-0 mt-0.5 truncate text-sm font-semibold text-black">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* =========================================================
   ITEMS
========================================================= */

function ComboGroup({ combo }) {
  const [expanded, setExpanded] = useState(true);
  const itemTotal = combo.items.reduce((sum, item) => sum + safeNumber(item.price), 0);
  const comboPrice = safeNumber(combo.comboPrice);
  const difference = comboPrice - itemTotal;

  return (
    <li className="overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--color-primary)_25%,transparent)]">
      <div className="flex items-center gap-3 bg-[linear-gradient(120deg,color-mix(in_srgb,var(--color-primary)_9%,white),white_70%)] px-3.5 py-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <ShineBadge tone="green" icon={Layers} className="h-5 px-2 text-[0.625rem]">
              Combo
            </ShineBadge>
            {combo.comboCode && <span className="text-xs font-normal text-black">#{combo.comboCode}</span>}
          </div>
          <h3 className="m-0 mt-1 truncate text-sm font-semibold text-black">{combo.comboName || 'Combo set'}</h3>
          <p className="m-0 text-xs font-normal text-black">
            {combo.items.length} pieces · Qty {combo.comboQty}
          </p>
        </div>
        <p className="m-0 text-base font-semibold tabular-nums text-black">{formatCurrency(comboPrice)}</p>
        <button
          type="button"
          aria-expanded={expanded}
          aria-label={expanded ? 'Hide combo pieces' : 'Show combo pieces'}
          onClick={() => setExpanded((open) => !open)}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-black ring-1 ring-black/10 hover:ring-primary"
        >
          <ChevronDown className={cn('size-4 transition-transform duration-200', expanded && 'rotate-180')} aria-hidden="true" />
        </button>
      </div>

      {expanded && (
        <>
          <ul className="m-0 list-none divide-y divide-dashed divide-black/10 p-0">
            {combo.items.map((item, index) => (
              <li key={item.id ?? index} className="flex items-center gap-3 px-3.5 py-3">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary-subtle text-[0.625rem] font-semibold text-black">
                  {index + 1}
                </span>
                <ProductImage item={item} className="size-14" />
                <div className="min-w-0 flex-1">
                  <p className="m-0 line-clamp-2 text-sm font-normal text-black capitalize">{String(item.product_name || '').toLowerCase()}</p>
                  <ItemMeta item={item} />
                </div>
                <p className="m-0 shrink-0 text-sm font-normal tabular-nums text-black">{formatCurrency(item.price)}</p>
              </li>
            ))}
          </ul>
          <dl className="m-0 grid gap-1.5 border-t border-black/[0.06] bg-primary-subtle/30 px-3.5 py-3">
            <Row label="Pieces total">{formatCurrency(itemTotal)}</Row>
            {difference !== 0 && (
              <Row label="Combo adjustment">
                <span className={difference < 0 ? 'text-success' : ''}>
                  {difference > 0 ? '+ ' : '− '}
                  {formatCurrency(Math.abs(difference))}
                </span>
              </Row>
            )}
            <Row label="Combo total" strong>
              {formatCurrency(comboPrice)}
            </Row>
          </dl>
        </>
      )}
    </li>
  );
}

function SingleItem({ item }) {
  return (
    <li className="flex items-center gap-3 rounded-xl border border-black/[0.06] p-3">
      <ProductImage item={item} className="size-16 sm:size-20" />
      <div className="min-w-0 flex-1">
        <h3 className="m-0 line-clamp-2 text-sm font-semibold text-black capitalize">{String(item.product_name || '').toLowerCase()}</h3>
        <ItemMeta item={item} />
      </div>
      <p className="m-0 shrink-0 text-sm font-semibold tabular-nums text-black">{formatCurrency(item.price)}</p>
    </li>
  );
}

function OrderItems({ items = [] }) {
  const { combos, singles } = useMemo(() => {
    const comboMap = {};
    const singleItems = [];
    items.forEach((item) => {
      if (item.in_combo && item.combo_id) {
        const key = String(item.combo_id);
        comboMap[key] ??= {
          comboId: item.combo_id,
          comboCode: item.combo_code,
          comboName: item.combo_name,
          comboPrice: item.combo_price,
          comboQty: item.combo_qty || 1,
          items: [],
        };
        comboMap[key].items.push(item);
      } else {
        singleItems.push(item);
      }
    });
    return { combos: Object.values(comboMap), singles: singleItems };
  }, [items]);

  return (
    <Section
      icon={ShoppingBag}
      title="Items in this order"
      description={`${items.length} ${items.length === 1 ? 'piece' : 'pieces'}`}
    >
      <ul className="m-0 grid list-none gap-3 p-0">
        {combos.map((combo) => (
          <ComboGroup key={combo.comboId} combo={combo} />
        ))}
        {singles.map((item, index) => (
          <SingleItem key={item.id ?? index} item={item} />
        ))}
      </ul>
    </Section>
  );
}

/* =========================================================
   SIDE CARDS
========================================================= */

function PriceSummary({ data }) {
  const productsTotal = safeNumber(data.products_grandTotal);
  const gst = safeNumber(data.products_GST);
  const grossTotal = safeNumber(data.products_grossTotal);
  const shipping = safeNumber(data.shipping_fee);
  const total = safeNumber(data.total_amount);
  const comboAdjustment = total - productsTotal - shipping;

  return (
    <Section icon={Receipt} title="Price breakdown">
      <dl className="m-0 grid gap-2.5">
        <Row label="Gross amount">{formatCurrency(grossTotal)}</Row>
        <Row label="GST">{formatCurrency(gst)}</Row>
        <Row label="Products">{formatCurrency(productsTotal)}</Row>
        {comboAdjustment !== 0 && (
          <Row label="Combo adjustment">
            <span className={comboAdjustment < 0 ? 'text-success' : ''}>
              {comboAdjustment > 0 ? '+ ' : '− '}
              {formatCurrency(Math.abs(comboAdjustment))}
            </span>
          </Row>
        )}
        <Row label="Shipping">{shipping === 0 ? <span className="font-semibold text-success">Free</span> : formatCurrency(shipping)}</Row>
      </dl>
      <div className="mt-4 flex items-end justify-between gap-3 border-t border-dashed border-black/15 pt-4">
        <div>
          <p className="m-0 text-sm font-semibold text-black">Total paid</p>
          <p className="m-0 text-xs font-normal text-black">Inclusive of all taxes</p>
        </div>
        <p className="m-0 text-base font-semibold tabular-nums text-black">{formatCurrency(total)}</p>
      </div>
    </Section>
  );
}

function PaymentCard({ paymentMode, paymentStatus, canRetryPayment, onRetry }) {
  const isPaid = paymentStatus === 'PAID' || paymentStatus === 'SUCCESS';
  const isCod = paymentMode === 'COD';
  const ModeIcon = isCod ? Banknote : CreditCard;

  return (
    <Section icon={CreditCard} title="Payment">
      <div className="flex items-center justify-between gap-3 rounded-xl border border-black/[0.06] bg-primary-subtle/30 p-3">
        <div className="flex items-center gap-3">
          <ModeIcon className="size-5 text-black" strokeWidth={1.75} aria-hidden="true" />
          <div>
            <p className="m-0 text-xs font-normal text-black">Method</p>
            <p className="m-0 text-sm font-semibold text-black">{isCod ? 'Cash on delivery' : paymentMode || 'Online'}</p>
          </div>
        </div>
        <span
          className={cn(
            'inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold capitalize',
            isPaid ? 'bg-success/10 text-success' : 'bg-white text-black ring-1 ring-black/10'
          )}
        >
          {String(paymentStatus || 'Pending').toLowerCase()}
        </span>
      </div>
      {isCod && (
        <p className="m-0 mt-3 flex items-start gap-2 text-xs font-normal text-black">
          <Info className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
          Payment will be collected when your order is delivered.
        </p>
      )}
      {canRetryPayment && (
        <Button block className="mt-4" onClick={onRetry}>
          Retry payment
        </Button>
      )}
    </Section>
  );
}

function AddressCard({ type, address }) {
  if (!address) return null;
  const isDelivery = type === 'delivery';
  const cityLine = [address.city, address.state].filter(Boolean).join(', ') + (address.pincode ? ` - ${address.pincode}` : '');

  return (
    <Section icon={isDelivery ? MapPin : Store} title={isDelivery ? 'Delivering to' : 'Shipped from'} className="h-full">
      <div className="flex flex-wrap items-center gap-2">
        <p className="m-0 text-sm font-semibold text-black">{address.name || address.customerName || (isDelivery ? 'Customer' : 'BMG Jewellers')}</p>
        {isDelivery && address.isDefault && (
          <span className="rounded-full bg-success/10 px-2 py-0.5 text-[0.625rem] font-semibold text-success">Default</span>
        )}
      </div>
      <address className="mt-1.5 text-sm leading-relaxed font-normal text-black not-italic">
        {[address.addressLine || address.addressLine1, address.addressLine2, address.locality, cityLine].filter(Boolean).map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
        {address.landmark && <span className="mt-1 block text-xs">Landmark: {address.landmark}</span>}
      </address>
      {address.phone && (
        <a href={`tel:${address.phone}`} className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-black no-underline hover:text-primary">
          <Phone className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
          {address.phone}
        </a>
      )}
    </Section>
  );
}

function OrderActions({ canReturn, canReorder, onReturn, onReorder, isReordering }) {
  return (
    <section className={cn(card, 'grid gap-2.5 p-4 sm:p-5')}>
      {canReorder && (
        <Button block variant="dark" onClick={onReorder} disabled={isReordering}>
          <RotateCcw aria-hidden="true" />
          {isReordering ? 'Processing…' : 'Order again'}
        </Button>
      )}
      {/* {canReturn && (
        <Button block variant="secondary" onClick={onReturn}>
          <PackageOpen aria-hidden="true" />
          Return this order
        </Button>
      )} */}
      <Link to="/products-page" className={cn(buttonVariants({ variant: 'secondary', glass: true }), 'w-full no-underline')}>
        Continue shopping
        <ArrowRight aria-hidden="true" />
      </Link>
      <p className="m-0 mt-1 flex items-start gap-2 text-xs font-normal text-black">
        <Headset className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
        <span>
          Need help with this order? Call or WhatsApp{' '}
          <a href="tel:7094670946" className="font-semibold text-black no-underline hover:text-primary">
            70946 70946
          </a>
          .
        </span>
      </p>
    </section>
  );
}

function OrderDetailsSkeleton() {
  const block = 'rounded-card bg-white ring-1 ring-black/[0.06] motion-safe:animate-pulse';
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading order">
      <div className={cn(block, 'h-44 bg-black/80')} />
      <div className={cn(block, 'h-32')} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className={cn(block, 'h-96')} />
        <div className="space-y-4">
          <div className={cn(block, 'h-56')} />
          <div className={cn(block, 'h-40')} />
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   CONFIRM DIALOGS
========================================================= */

function CancelDialog({ open, onClose, onConfirm, isCancelling }) {
  const [reason, setReason] = useState('');
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent title="Cancel this order?" description="Tell us why, so we can do better next time." className="max-w-md">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (reason.trim()) onConfirm(reason.trim());
          }}
          className="grid gap-4"
        >
          <label className="grid gap-1.5 text-sm font-semibold text-black">
            Reason
            <Textarea value={reason} onChange={(event) => setReason(event.target.value)} rows={3} placeholder="For example: ordered the wrong size" required />
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="secondary" onClick={onClose}>
              Keep order
            </Button>
            <Button type="submit" variant="destructive" disabled={!reason.trim() || isCancelling}>
              <Ban aria-hidden="true" />
              {isCancelling ? 'Cancelling…' : 'Cancel order'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ConfirmDialog({ open, title, description, confirmLabel, onClose, onConfirm }) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent title={title} description={description} className="max-w-sm">
        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="secondary" onClick={onClose}>
            Not now
          </Button>
          <Button variant="dark" onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* =========================================================
   PAGE
========================================================= */

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  // 'cancel' | 'reorder' | 'return' | null
  const [dialog, setDialog] = useState(null);

  const { data: orderTrackData, refetch: fetchOrderTrackData, isLoading: orderTrackLoading, isError: orderTrackError } = useTrackingById(id);
  const { mutate: cancelOrder, isLoading: isCancelling } = useCancelOrder();
  const { mutateAsync: createReOrder, isLoading: isReordering } = useCreateReOrder();
  const { data: orderStatusMaster } = useOrderStatusMaster();

  const paymentMode = orderTrackData?.payment_mode || 'Online';
  const paymentStatus = orderTrackData?.payment_status || 'PENDING';
  const currentStatus = orderTrackData?.current_status || 'PLACED';
  const items = orderTrackData?.order_items || [];
  const canCancel = Boolean(orderTrackData?.canCancel);
  // Online orders can't be returned, so the Return button stays hidden.
  const canReturn = false;
  // canReorder and canRetryPayment are separate backend flags.
  const canReorder = Boolean(orderTrackData?.canReorder);
  const canRetryPayment = Boolean(orderTrackData?.canRetryPayment);

  const closeDialog = () => setDialog(null);

  const handleCancel = (reason) => {
    cancelOrder(
      {
        orderId: orderTrackData.order_id,
        newStatus: 'CANCELLED',
        remarks: `Cancelled by user: ${reason}`,
        paymentStatus: orderTrackData.payment_status,
      },
      {
        onSuccess: () => {
          toast.success('Order cancelled successfully');
          fetchOrderTrackData();
          setIsStatusModalOpen(false);
          closeDialog();
        },
        onError: () => toast.error('Failed to cancel order'),
      }
    );
  };

  const requestReorder = () => {
    if (!canReorder) {
      navigate('/products-page');
      return;
    }
    setDialog('reorder');
  };

  const handleReorder = async () => {
    closeDialog();
    try {
      const result = await createReOrder(orderTrackData.order_id);
      if (result?.newOrderId) navigate(`/payment/${result.newOrderId}`);
    } catch {
      toast.error('Unable to reorder this order');
    }
  };

  const handleReturn = () => {
    closeDialog();
    navigate('/return', { state: orderTrackData });
  };

  if (orderTrackLoading) return <OrderDetailsSkeleton />;

  if (!orderTrackData) {
    return (
      <div className={cn(card, 'mx-auto max-w-md px-6 py-12 text-center')}>
        <PremiumIcon icon={PackageOpen} size="lg" className="mx-auto" />
        <h1 className="m-0 mt-4 text-base font-semibold text-black">Order not found</h1>
        <p className="m-0 mt-1 text-sm font-normal text-black">We couldn&apos;t find this order. It may belong to another account.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link to="/account/orders" className={cn(buttonVariants({ variant: 'secondary', glass: true }), 'no-underline')}>
            My orders
          </Link>
          <Link to="/products-page" className={cn(buttonVariants({ variant: 'dark', glass: true }), 'no-underline')}>
            Continue shopping
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <OrderHero
        orderId={orderTrackData.order_id || id}
        status={currentStatus}
        total={safeNumber(orderTrackData.total_amount)}
        products={orderTrackData.total_products}
        paymentMode={paymentMode === 'COD' ? 'Cash on delivery' : paymentMode}
        shippingFee={safeNumber(orderTrackData.shipping_fee)}
        canCancel={canCancel}
        isCancelling={isCancelling}
        onCancel={() => setDialog('cancel')}
        onTrack={() => setIsStatusModalOpen(true)}
      />

      <Section icon={Truck} title="Order progress" description="Where your order is right now" bodyClassName="overflow-x-auto p-2 sm:p-3">
        <HorizontalTimeline currentStatus={currentStatus} statuses={orderStatusMaster?.statuses || ORDER_STATUS_MASTER} />
      </Section>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <OrderItems items={items} />
          <div className="grid gap-4 md:grid-cols-2">
            <AddressCard type="delivery" address={orderTrackData.delivery_address} />
            <AddressCard type="origin" address={orderTrackData.origin_address} />
          </div>
        </div>

        <div className="space-y-4 lg:sticky lg:top-[8.5rem]">
          <PriceSummary data={orderTrackData} />
          <PaymentCard
            paymentMode={paymentMode}
            paymentStatus={paymentStatus}
            canRetryPayment={canRetryPayment}
            onRetry={() => navigate(`/payment/${orderTrackData.order_id}`)}
          />
          <OrderActions
            canReturn={canReturn}
            canReorder={canReorder}
            onReturn={() => setDialog('return')}
           // onReorder={requestReorder}
            isReordering={isReordering}
          />
        </div>
      </div>

      <CancelDialog key={dialog === 'cancel' ? 'open' : 'closed'} open={dialog === 'cancel'} onClose={closeDialog} onConfirm={handleCancel} isCancelling={isCancelling} />
      <ConfirmDialog
        open={dialog === 'reorder'}
        title="Order these pieces again?"
        description="We'll create a new order with the same items and take you to payment."
        confirmLabel="Order again"
        onClose={closeDialog}
        onConfirm={handleReorder}
      />
      <ConfirmDialog
        open={dialog === 'return'}
        title="Return this order?"
        description="Returns are accepted for damaged, defective or wrong items within 48 hours of delivery."
        confirmLabel="Start return"
        onClose={closeDialog}
        onConfirm={handleReturn}
      />

      {isStatusModalOpen && (
        <TrackOrderModal
          orderId={id}
          data={orderTrackData}
          refetch={fetchOrderTrackData}
          loading={orderTrackLoading}
          error={orderTrackError}
          open={isStatusModalOpen}
          onClose={() => setIsStatusModalOpen(false)}
        />
      )}
    </div>
  );
};

export default OrderDetail;
