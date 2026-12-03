import { usePayments } from "../../../payment/hooks/payment/usePaymentOption";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, Ban, Banknote, Briefcase, Check, ChevronDown, CreditCard, Home, Landmark, LockKeyhole,
  MapPin, Pencil, Phone, Plus, QrCode, ShieldCheck, ShoppingBag, Truck,
} from "lucide-react";
import { toast } from "react-toastify";
import { useCreateOrder } from "../../../orders/hooks/order/useOrderMutation";
import { useCurrentProfile } from "../../../account/hooks/userProfile/useUserProfileQuery";
import { useCreateAddress, useUpdateAddress, useAddressesByCustomer, useDeleteAddress } from "../../../address/hooks/address/useNewAddress";
import { useCheckPincode, useCheckShippingPrice } from "../../../address/hooks/pincode/usePincode";
import { usePincode } from "../../../../context/pinocde/PincodeContext";
import { getImage } from "../../../../utils/getProductImages";
import { formatCurrency, formatNumber, formatWeight } from "../../../../utils/index.js";
import fallbackImage from "../../../../assets/icons/silverIcon.png";
import { AddressModal } from "../../../address/components/address/AddressModal";
import AddressFormDrawer from "../../../address/components/AddressFormDrawer";
import { Button, DefaultBadge, Spinner } from "@/components/ui";
import { cn } from "@/lib/utils";

const STEPS = [
  { label: "Delivery", hint: "Where it goes" },
  { label: "Review", hint: "Check your items" },
  { label: "Payment", hint: "Pay securely" },
];

const card =
  "overflow-hidden rounded-card border border-black/[0.06] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-18px_color-mix(in_srgb,var(--color-primary)_40%,transparent)]";

function ProgressStepper({ currentStep, onStepChange, disabled }) {
  return (
    <ol aria-label="Checkout progress" className="m-0 flex list-none items-center p-0">
      {STEPS.map(({ label, hint }, index) => {
        const step = index + 1;
        const complete = step < currentStep;
        const active = step === currentStep;
        const Tag = complete ? "button" : "span";
        return (
          <li key={label} className="flex min-w-0 flex-1 items-center last:flex-none" aria-current={active ? "step" : undefined}>
            <Tag
              {...(complete ? { type: "button", disabled, onClick: () => onStepChange(step) } : {})}
              className={cn(
                "flex min-w-0 items-center gap-2.5 border-0 bg-transparent p-0 text-left",
                complete && "cursor-pointer"
              )}
            >
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors sm:size-9",
                  active && "bg-primary text-white shadow-[0_6px_16px_-6px_var(--color-primary)] ring-4 ring-primary/15",
                  complete && "bg-green-600 text-white",
                  !active && !complete && "border border-black/15 bg-white text-black"
                )}
              >
                {complete ? <Check className="size-4" strokeWidth={2.5} aria-label="Completed" /> : step}
              </span>
              <span className="hidden min-w-0 sm:block">
                <span className={cn("block text-sm text-black", active ? "font-semibold" : "font-medium")}>{label}</span>
                <span className="block truncate text-xs font-light text-black">{hint}</span>
              </span>
              <span className={cn("text-xs text-black sm:hidden", active ? "font-semibold" : "font-light")}>{label}</span>
            </Tag>
            {step < STEPS.length && (
              <span aria-hidden="true" className="mx-2 h-[2px] flex-1 sm:mx-6 ">
                <span className={cn("block h-full", complete ? "bg-green-600" : "bg-black/10")} />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function getShippingDisplay({ shippingFee, hasPincode, isLoading, isUnavailable, error }) {
  if (!hasPincode) return "Select a delivery address";
  if (isLoading) return "Checking delivery";
  if (isUnavailable) return "Delivery unavailable";
  if (error || shippingFee == null) return "Unable to calculate";
  return shippingFee === 0 ? "Free" : formatCurrency(shippingFee);
}

const REVIEW_PREVIEW_COUNT = 3;

/** Opens or folds a long item list, so it never needs its own scroll. */
function ShowMoreButton({ expanded, hiddenCount, onToggle }) {
  return (
    <button
      type="button"
      aria-expanded={expanded}
      onClick={onToggle}
      className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-control border border-dashed border-black/15 bg-white py-2.5 text-xs font-semibold text-black transition-colors hover:border-primary hover:bg-primary-subtle/50"
    >
      {expanded ? "Show fewer items" : `Show ${hiddenCount} more ${hiddenCount === 1 ? "item" : "items"}`}
      <ChevronDown className={cn("size-3.5 transition-transform duration-200", expanded && "rotate-180")} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}

function ItemList({ items, large = false }) {
  const [expanded, setExpanded] = useState(false);
  // The review step shows a few pieces and folds the rest; the side summary scrolls inside its own short box.
  const foldable = large && items.length > REVIEW_PREVIEW_COUNT + 1;
  const shown = foldable && !expanded ? items.slice(0, REVIEW_PREVIEW_COUNT) : items;
  return (
    <>
    <ul className={cn("m-0 list-none divide-y divide-black/[0.06] p-0", !large && "premium-scroll max-h-72 pr-2")}>
      {shown.map((item, index) => {
        const name = item.productName || item.name || item.itemName || "Jewellery";
        const weight = Number(item.netWt ?? item.weight);
        const qty = Number(item.quantity) || 1;
        return (
          <li key={item.productId || item.sno || index} className="flex items-center gap-3 py-3">
            <span className="relative shrink-0">
              <img
                src={getImage(item.imagePath || item.image, fallbackImage)}
                alt=""
                loading="lazy"
                className={cn("aspect-square rounded-xl border border-black/[0.06] bg-primary-subtle object-cover", large ? "w-20" : "w-14")}
              />
              {qty > 1 && (
                <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-black text-[0.625rem] font-semibold text-white">
                  {qty}
                </span>
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className={cn("line-clamp-2 font-medium text-black", large ? "text-[0.9375rem]" : "text-sm")}>{name}</span>
              <span className="mt-0.5 block text-xs font-light text-black">
                {[weight > 0 && formatWeight(weight), item.tagNo && `Tag ${item.tagNo}`].filter(Boolean).join(" · ")}
              </span>
            </span>
            <span className={cn("shrink-0 font-semibold tabular-nums text-black", large ? "text-base" : "text-sm")}>
              {formatCurrency(item.price)}
            </span>
          </li>
        );
      })}
    </ul>
    {foldable && (
      <ShowMoreButton expanded={expanded} hiddenCount={items.length - REVIEW_PREVIEW_COUNT} onToggle={() => setExpanded((open) => !open)} />
    )}
    </>
  );
}

function PriceRows({ subtotal, total, shippingFee, shippingText, isFree }) {
  return (
    <dl className="m-0 grid gap-2.5 text-sm">
      <div className="flex justify-between gap-3">
        <dt className="font-light text-black">Subtotal</dt>
        <dd className="m-0 font-medium tabular-nums text-black">{formatCurrency(subtotal)}</dd>
      </div>
      <div className="flex justify-between gap-3" role="status">
        <dt className="font-light text-black">Delivery</dt>
        <dd className={cn("m-0 text-right font-medium", isFree ? "text-success" : "text-black")}>{shippingText}</dd>
      </div>
      <div className="mt-1 flex items-end justify-between gap-3 border-t border-dashed border-black/15 pt-3">
        <dt>
          <span className="block font-semibold text-black">{shippingFee == null ? "Subtotal" : "Total"}</span>
          <span className="block text-xs font-light text-black">Inclusive of all taxes</span>
        </dt>
        <dd className="m-0 text-xl font-semibold tabular-nums text-black">{formatCurrency(total)}</dd>
      </div>
    </dl>
  );
}

function AddressBlock({ address, compact = false }) {
  const type = address.addressType || (address.companyName ? "work" : "home");
  const TypeIcon = type === "work" ? Briefcase : Home;
  return (
    <div className="flex min-w-0 gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/20 bg-white text-primary">
        <TypeIcon className="size-[1.125rem]" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="m-0 flex flex-wrap items-center gap-2 font-semibold text-black">
          {address.name}
          <span className="rounded-full border border-black/10 px-2 py-0.5 text-[0.625rem] font-medium tracking-[0.12em] uppercase">{type}</span>
          {address.isDefault && !compact && <DefaultBadge className="h-5 px-2 text-[0.625rem]" />}
        </p>
        <address className="mt-1 text-sm leading-relaxed font-light break-words text-black not-italic">
          {compact
            ? [address.addressLine, address.locality, address.city, address.pincode].filter(Boolean).join(", ")
            : (
              <>
                <span className="block">{address.addressLine}</span>
                <span className="block">{[address.locality, address.city].filter(Boolean).join(", ")}</span>
                <span className="block">{[address.state, address.pincode].filter(Boolean).join(" - ")}</span>
              </>
            )}
        </address>
        {!compact && (
          <p className="m-0 mt-2 inline-flex items-center gap-1.5 text-sm text-black">
            <Phone className="size-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
            +91 {address.phone}
          </p>
        )}
      </div>
    </div>
  );
}

const PAYMENT_OPTIONS = [
  {
    value: "ONLINE",
    label: "Pay online",
    description: "UPI, cards and net banking",
    icon: CreditCard,
    chips: [{ icon: QrCode, label: "UPI" }, { icon: CreditCard, label: "Cards" }, { icon: Landmark, label: "Net banking" }],
  },
  { value: "COD", label: "Cash on delivery", description: "Pay when your order arrives", icon: Banknote },
];

const EnhancedCheckout = ({ initialCartItems, subtotal }) => {



  const navigate = useNavigate();
  const [cartItems] = useState(() => {
    if (initialCartItems?.length) return initialCartItems;
    try {
      const storedCart = JSON.parse(localStorage.getItem('cartitems') || 'null');
      return storedCart?.items || [];
    } catch (error) {
      console.error('Failed to parse cart from localStorage:', error);
      return [];
    }
  });



  const [currentStep, setCurrentStep] = useState(1);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMode, setPaymentMode] = useState("ONLINE");
  const paymentSettings = usePayments();
  const availablePayments = useMemo(() => {
    const settings = Array.isArray(paymentSettings.data) ? paymentSettings.data : [];
    return settings.filter((option) => option.active === true).flatMap((option) => {
      const name = String(option.paymentName || "").toUpperCase();
      const mode = name === "CASH" ? "COD" : name;
      const display = PAYMENT_OPTIONS.find((item) => item.value === mode);
      if (display) return [display];
      if (name === "UPI") {
        return [{
          value: "UPI",
          label: "UPI",
          description: "Pay using a UPI app through Razorpay",
          icon: QrCode,
        }];
      }
      return [];
    });
  }, [paymentSettings.data]);

  useEffect(() => {
    if (!availablePayments.some((option) => option.value === paymentMode)) {
      setPaymentMode(availablePayments[0]?.value || "");
    }
  }, [availablePayments, paymentMode]);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [pincode] = useState(null);
  const [addressFormOpen, setAddressFormOpen] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);
  const orderInFlight = useRef(false);

  const { data: profile } = useCurrentProfile();
  const { pincode: storedPincode } = usePincode();
  const { data: addresses, isLoading: addressesLoading, refetch: refetchAddresses } = useAddressesByCustomer(profile?.id);
  const { mutate: createOrderMutation } = useCreateOrder();
  const { mutate: createAddress } = useCreateAddress();
  const { mutate: updateAddress } = useUpdateAddress();
  const { mutate: deleteAddress } = useDeleteAddress();



  const finalPincode = selectedAddress?.pincode || storedPincode || pincode || null;
  const normalizedFinalPincode = String(finalPincode || '').trim();
  const hasPincode = /^\d{6}$/.test(normalizedFinalPincode);
  const {
    data: pincodeAvailability,
    isLoading: pincodeLoading,
    error: pincodeError
  } = useCheckPincode(hasPincode ? normalizedFinalPincode : '');
  const isPincodeServiceable = pincodeAvailability?.status === true;
  const isPincodeUnavailable = hasPincode && !pincodeLoading &&
    pincodeAvailability?.status === false;

  const totalWeight = useMemo(() => {
    if (!cartItems?.length) return 0;
    return cartItems.reduce((total, item) => total + (Number(item.netWt) || 0), 0);
  }, [cartItems]);

  const {
    data: shippingData,
    isLoading: shippingLoading,
    error: shippingError
  } = useCheckShippingPrice(isPincodeServiceable ? normalizedFinalPincode : null, totalWeight);
  const parsedShippingFee = Number(shippingData?.totalAmount);
  const shippingFee = hasPincode && isPincodeServiceable &&
    shippingData?.totalAmount != null && Number.isFinite(parsedShippingFee)
    ? parsedShippingFee : null;
  const totalAmount = (subtotal || 0) + (shippingFee ?? 0);

  const isShippingLoading = hasPincode &&
    (pincodeLoading || (isPincodeServiceable && shippingLoading));
  const shippingDisplayError = pincodeError || shippingError;
  const shippingDisplayText = getShippingDisplay({
    shippingFee,
    hasPincode,
    isLoading: isShippingLoading,
    isUnavailable: isPincodeUnavailable,
    error: shippingDisplayError
  });

  useEffect(() => {
    if (!Array.isArray(addresses)) return;
    setSelectedAddress((current) =>
      addresses.find((address) => address.id === current?.id) ||
      addresses.find((address) => address.isDefault) ||
      addresses[0] ||
      null
    );
  }, [addresses]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStep]);

  // Returns a promise so the address drawer can show "Saving" and any error.
  const handleSaveAddress = (addressData) =>
    new Promise((resolve, reject) => {
      const payload = { ...addressData, customerId: profile?.id };
      const callbacks = {
        onSuccess: (saved) => {
          refetchAddresses();
          // Deliver to the address the shopper just added or edited.
          const savedAddress = saved?.data ?? saved;
          if (savedAddress?.id) setSelectedAddress(savedAddress);
          resolve(saved);
        },
        onError: (err) => reject(err),
      };
      if (addressData.id) updateAddress({ id: addressData.id, addressData: payload }, callbacks);
      else createAddress(payload, callbacks);
    });

  const handleDeleteAddress = (addressId) => {
    deleteAddress(addressId, {
      onSuccess: () => {
        refetchAddresses();
        if (selectedAddress?.id === addressId) setSelectedAddress(null);

      },

    });
  };

  const handleNextStep = () => {
    if (currentStep === 1 && !selectedAddress) {
      toast.error('Please select a delivery address');
      return;
    }
    if (currentStep === 1 && !hasPincode) {
      toast.error('Please set a valid delivery pincode');
      return;
    }
    if (currentStep === 1 && isShippingLoading) {
      toast.info('Please wait while shipping availability is checked');
      return;
    }
    if (currentStep === 1 && isPincodeUnavailable) {
      toast.error('Delivery is not available for this pincode');
      return;
    }
    if (currentStep === 1 && shippingDisplayError) {
      toast.error('Unable to calculate shipping for this pincode');
      return;
    }
    if (currentStep === 1 && shippingFee == null) {
      toast.info('Please wait for the shipping fee');
      return;
    }
    setCurrentStep(prev => Math.min(prev + 1, 3));
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const proceedWithOrder = useCallback(
    (paymentMode, paymentType = null) => {
      if (orderInFlight.current || !selectedAddress || shippingFee == null) return;

      const orderPayload = {
        customerName: selectedAddress.name,
        contact: selectedAddress.phone,
        email: profile?.email,
        totalAmount,
        paymentMode,          // 'ONLINE' or 'COD'
        paymentType,          // only used for online
        paymentStatus: "PENDING",
        shippingPincode: finalPincode,
        address:selectedAddress,
        items: cartItems.map((item) => ({
          itemId: item.itemId,
          productName: item.productName,
          grossAmount: parseFloat(item.grossAmount),
          price: parseFloat(item.price),
          tagNo: item.tagNo,
          sno: item.sno,
          grsWt: parseFloat(item.grsWt),
          netWt: parseFloat(item.netWt),
          imagePath: item.imagePath,
          quantity: item.quantity,
          gstType: item.gstType,
          gstPer: parseFloat(item.gstPer),
          gstAmount: Number(item.gstAmount) || 0,
          ...(item.comboId && {
            comboId: item.comboId,
          }),
        })),
      };



      // Save to localStorage
      localStorage.setItem("order", JSON.stringify(orderPayload));

      orderInFlight.current = true;
      setIsProcessing(true);


      createOrderMutation(orderPayload, {
        onSuccess: (response) => {
          if (!response?.orderId) {
            orderInFlight.current = false;
            setIsProcessing(false);
            toast.error("The order reference was not returned.");
            return;
          }

          if (paymentMode === "COD") {
          
            toast.success("Order placed successfully!");
            navigate(`/payment-success?orderId=${response.orderId}&mode=cod`, {
              state: { orderPayload },
            });
          } else {
            navigate(`/payment/${response.orderId}`, {
              state: { orderPayload, paymentMode, paymentType, isOnlinePayment: true },
            });
          }
        },
        onError: (error) => {
          orderInFlight.current = false;
          setIsProcessing(false);
          toast.error(error.message || "Failed to create order. Please try again.");
        },
      });
    },
    [cartItems, totalAmount, selectedAddress, profile?.email, finalPincode, shippingFee, createOrderMutation, navigate]
  );

  const submitOrder = useCallback(() => {
    if (!selectedAddress) {
      toast.error("Please select a delivery address");
      return;
    }

    if (!cartItems || cartItems.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    if (paymentSettings.isError || !availablePayments.some((option) => option.value === paymentMode)) {
      toast.error("Please select an available payment method.");
      return;
    }

    if (paymentMode === "ONLINE" || paymentMode === "UPI") {
      proceedWithOrder("ONLINE", paymentMode === "UPI" ? "UPI" : null);
      return;
    }

    if (paymentMode === "COD") {
      // Directly proceed with COD
      proceedWithOrder("COD");
    }
  }, [selectedAddress, cartItems, paymentMode, proceedWithOrder, availablePayments, paymentSettings.isError]);



  const summaryProps = {
    items: cartItems,
    subtotal,
    total: totalAmount,
    shippingFee,
    shippingText: shippingDisplayText,
  };
  const deliveryReady = Boolean(selectedAddress && hasPincode && !isShippingLoading &&
    !isPincodeUnavailable && !shippingDisplayError && shippingFee != null);

  const isFree = shippingFee === 0;
  const contactNumber = profile?.contactNumber;
  const stepTitle = ["Delivery address", "Review your order", "Payment method"][currentStep - 1];
  const stepHint = [
    "Choose where we should deliver your jewellery",
    "Check your pieces before you pay",
    "All payments are encrypted and secure",
  ][currentStep - 1];

  return (
    <div className="min-h-screen bg-primary-subtle/50 px-3 pt-5 pb-32 sm:px-6 lg:pt-8 lg:pb-14">
      {isProcessing && (
        <div className="fixed inset-0 z-[1100] grid place-items-center bg-black/40 px-4 backdrop-blur-[2px]" role="status">
          <div className="flex items-center gap-3 rounded-card bg-white px-6 py-5 text-sm font-medium text-black shadow-popover">
            <Spinner className="size-5" label="Creating your order" />
            Creating your order
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl">
        <header className="mb-5 flex flex-wrap items-end justify-between gap-3 lg:mb-7">
          <div>
            <Link to="/cart" className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-black no-underline hover:text-primary">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to cart
            </Link>
            <h1 className="m-0 flex items-center gap-2.5 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
              Secure checkout
              <LockKeyhole className="size-5 text-primary" strokeWidth={2} aria-hidden="true" />
            </h1>
          </div>
          <span className="inline-flex h-9 items-center gap-2 rounded-full border border-black/10 bg-white px-3.5 text-sm font-medium text-black shadow-sm">
            <ShoppingBag className="size-4 text-primary" strokeWidth={1.75} aria-hidden="true" />
            {formatNumber(cartItems.length, 0)} {cartItems.length === 1 ? "item" : "items"}
          </span>
        </header>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-7">
          <div className="min-w-0 space-y-4">
            <div className={cn(card, "px-4 py-4 sm:px-6")}>
              <ProgressStepper currentStep={currentStep} onStepChange={setCurrentStep} disabled={isProcessing} />
            </div>

            {/* Phones: collapsible summary above the step */}
            {currentStep !== 2 && (
              <div className={cn(card, "lg:hidden")}>
                <button
                  type="button"
                  aria-expanded={summaryOpen}
                  aria-controls="checkout-mobile-summary"
                  onClick={() => setSummaryOpen((open) => !open)}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 border-0 bg-transparent px-4 py-3.5 text-sm text-black"
                >
                  <span className="inline-flex items-center gap-2 font-medium">
                    <ShoppingBag className="size-4 text-primary" strokeWidth={1.75} aria-hidden="true" />
                    {summaryOpen ? "Hide" : "Show"} order summary
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
                    {formatCurrency(totalAmount)}
                    <ChevronDown className={cn("size-4 transition-transform", summaryOpen && "rotate-180")} aria-hidden="true" />
                  </span>
                </button>
                {summaryOpen && (
                  <div id="checkout-mobile-summary" className="grid gap-4 border-t border-black/[0.06] p-4">
                    <ItemList items={cartItems} />
                    <PriceRows {...summaryProps} isFree={isFree} />
                  </div>
                )}
              </div>
            )}

            <section className={card} aria-labelledby="checkout-step-heading">
              <div className="flex items-center gap-3.5 border-b border-black/[0.06] px-4 py-4 sm:px-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-[color-mix(in_srgb,var(--color-primary)_75%,black)] text-white shadow-[0_6px_14px_-6px_var(--color-primary)]">
                  {currentStep === 1 ? <MapPin className="size-5" strokeWidth={1.75} aria-hidden="true" />
                    : currentStep === 2 ? <ShoppingBag className="size-5" strokeWidth={1.75} aria-hidden="true" />
                    : <CreditCard className="size-5" strokeWidth={1.75} aria-hidden="true" />}
                </span>
                <div className="min-w-0">
                  <h2 id="checkout-step-heading" className="m-0 text-lg font-semibold tracking-tight text-black sm:text-xl">{stepTitle}</h2>
                  <p className="m-0 mt-0.5 text-sm font-light text-black">{stepHint}</p>
                </div>
              </div>

              <div className="grid gap-4 p-4 sm:p-6">
                {currentStep === 1 && (
                  <>
                    {addressesLoading ? (
                      <div className="flex items-center gap-3 rounded-xl border border-black/[0.06] p-4 text-sm text-black">
                        <Spinner /> Loading your addresses
                      </div>
                    ) : selectedAddress ? (
                      <div className="relative rounded-xl border border-primary/40 bg-gradient-to-br from-primary-subtle to-white p-4 sm:p-5">
                        <span className="absolute top-4 right-4 grid size-6 place-items-center rounded-full bg-primary text-white sm:top-5 sm:right-5">
                          <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                        </span>
                        <div className="pr-8">
                          <AddressBlock address={selectedAddress} />
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2 border-t border-black/[0.06] pt-3">
                          <Button variant="outline" size="sm" onClick={() => setShowAddressModal(true)}>
                            <MapPin aria-hidden="true" />
                            Change address
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setAddressFormOpen(true)}>
                            <Plus aria-hidden="true" />
                            Add new
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAddressFormOpen(true)}
                        className="grid w-full cursor-pointer place-items-center gap-2 rounded-xl border border-dashed border-primary/50 bg-primary-subtle/60 px-4 py-8 text-center text-black transition-colors hover:border-primary"
                      >
                        <span className="grid size-12 place-items-center rounded-full bg-primary text-white shadow-[0_8px_18px_-8px_var(--color-primary)]">
                          <Plus className="size-5" aria-hidden="true" />
                        </span>
                        <span className="text-[0.9375rem] font-semibold">Add a delivery address</span>
                        <span className="text-xs font-light">We'll check delivery to your PIN code straight away</span>
                      </button>
                    )}

                    {selectedAddress && (
                      <div
                        role="status"
                        className={cn(
                          "flex items-center gap-3 rounded-xl border px-4 py-3 text-sm",
                          isPincodeUnavailable || shippingDisplayError ? "border-destructive/30 bg-destructive-soft" : "border-black/[0.06] bg-white"
                        )}
                      >
                        <Truck className={cn("size-5 shrink-0", isPincodeUnavailable ? "text-destructive" : "text-primary")} strokeWidth={1.75} aria-hidden="true" />
                        <span className="flex-1 text-black">
                          {isShippingLoading ? "Checking delivery to " : isPincodeUnavailable ? "We don't deliver to " : "Delivering to "}
                          <span className="font-semibold">{normalizedFinalPincode}</span>
                        </span>
                        {isShippingLoading ? <Spinner className="size-4" /> : (
                          <span className={cn("font-semibold", isFree ? "text-success" : "text-black")}>
                            {isFree ? "Free delivery" : shippingDisplayText}
                          </span>
                        )}
                      </div>
                    )}

                    {contactNumber && (
                      <p className="m-0 flex items-center gap-2 text-xs font-light text-black">
                        <Phone className="size-3.5 text-primary" aria-hidden="true" />
                        Order updates will be sent to +91 {contactNumber}
                      </p>
                    )}
                  </>
                )}

                {currentStep === 2 && (
                  <>
                    {selectedAddress && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.06] bg-primary-subtle/50 p-4">
                        <div className="min-w-0 flex-1">
                          <p className="m-0 mb-2 text-[0.6875rem] font-semibold tracking-[0.16em] text-black uppercase">Delivering to</p>
                          <AddressBlock address={selectedAddress} compact />
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setCurrentStep(1)}>
                          <Pencil aria-hidden="true" />
                          Edit
                        </Button>
                      </div>
                    )}
                    <ItemList items={cartItems} large />
                    <div className="rounded-xl bg-primary-subtle/50 p-4 lg:hidden">
                      <PriceRows {...summaryProps} isFree={isFree} />
                    </div>
                  </>
                )}

                {currentStep === 3 && (
                  <fieldset className="m-0 grid gap-3 border-0 p-0">
                    <legend className="sr-only">Choose a payment method</legend>
                    {paymentSettings.isPending && <p role="status">Loading payment options…</p>}
                    {paymentSettings.isError && (
                      <div role="alert">
                        <p>Payment options couldn’t be loaded.</p>
                        <button type="button" onClick={() => paymentSettings.refetch()} className="min-h-11 text-primary underline">
                          Try again
                        </button>
                      </div>
                    )}
                    {!paymentSettings.isPending && !paymentSettings.isError && availablePayments.length === 0 && (
                      <p role="status">Payments are currently unavailable. Please try again later.</p>
                    )}
                    {availablePayments.map(({ value, label, description, icon: Icon, chips }) => {
                      const checked = paymentMode === value;
                      return (
                        <label
                          key={value}
                          className={cn(
                            "flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors",
                            checked ? "border-primary bg-primary-subtle/70 ring-1 ring-primary" : "border-black/10 bg-white hover:border-primary/40"
                          )}
                        >
                          <input
                            type="radio"
                            name="payment"
                            value={value}
                            checked={checked}
                            onChange={() => setPaymentMode(value)}
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={cn(
                              "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors",
                              checked ? "border-primary" : "border-black/25"
                            )}
                          >
                            {checked && <span className="size-2.5 rounded-full bg-primary" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2 text-[0.9375rem] font-semibold text-black">
                              <Icon className="size-[1.125rem] text-primary" strokeWidth={1.75} aria-hidden="true" />
                              {label}
                            </span>
                            <span className="mt-0.5 block text-sm font-light text-black">{description}</span>
                            {chips && (
                              <span className="mt-3 flex flex-wrap gap-1.5">
                                {chips.map(({ icon: ChipIcon, label: chip }) => (
                                  <span key={chip} className="inline-flex h-7 items-center gap-1.5 rounded-full border border-black/10 bg-white px-2.5 text-xs font-medium text-black">
                                    <ChipIcon className="size-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                                    {chip}
                                  </span>
                                ))}
                              </span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                    <p className="m-0 flex items-center gap-2 text-xs font-light text-black">
                      <ShieldCheck className="size-4 text-success" strokeWidth={1.75} aria-hidden="true" />
                      You'll be taken to our secure payment partner to complete online payments.
                    </p>
                    <p className="m-0 flex items-start gap-2 rounded-xl border border-black/[0.06] bg-primary-subtle/50 px-3 py-2.5 text-xs font-normal text-black">
                      <Ban className="mt-px size-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        Online orders can't be returned, and cancellation charges are applicable. By placing this order you agree to our{" "}
                        <Link to="/terms-conditions" className="font-semibold text-black underline underline-offset-2 hover:text-primary">terms & conditions</Link>.
                      </span>
                    </p>
                  </fieldset>
                )}
              </div>

              {/* Actions: sticky bar on phones, card footer on desktop */}
              <div
                className={cn(
                  "z-30 items-center gap-2 border-t border-black/[0.06] bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:static lg:flex lg:bg-white lg:px-6 lg:py-4",
                  showAddressModal || addressFormOpen || isProcessing
                    ? "hidden"
                    : "fixed inset-x-0 bottom-0 flex shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.2)] lg:shadow-none"
                )}
              >
                <div className="mr-auto shrink-0 lg:hidden">
                  <span className="block text-xs font-light text-black">{shippingFee == null ? "Subtotal" : "Total"}</span>
                  <strong className="block text-lg font-semibold tabular-nums text-black">{formatCurrency(totalAmount)}</strong>
                </div>
                {currentStep > 1 && (
                  <Button variant="outline" onClick={handlePrevStep} disabled={isProcessing} aria-label="Back" className="shrink-0 lg:mr-auto">
                    <ArrowLeft aria-hidden="true" />
                    <span className="hidden sm:inline">Back</span>
                  </Button>
                )}
                {currentStep < 3 ? (
                  <Button onClick={handleNextStep} disabled={!deliveryReady} className="group min-w-0 lg:ml-auto lg:min-w-52">
                    {currentStep === 1 ? "Review order" : <>Continue<span className="hidden sm:inline"> to payment</span></>}
                    <ArrowRight className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Button>
                ) : (
                  <Button onClick={submitOrder} disabled={!deliveryReady || isProcessing || paymentSettings.isPending || paymentSettings.isError || !availablePayments.some((option) => option.value === paymentMode)} loading={isProcessing} className="min-w-0 lg:ml-auto lg:min-w-52">
                    <LockKeyhole aria-hidden="true" />
                    {paymentMode !== "COD" ? <>Pay<span className="hidden sm:inline"> {formatCurrency(totalAmount)}</span><span className="sm:hidden"> now</span></> : "Place order"}
                  </Button>
                )}
              </div>
            </section>
          </div>

          {/* Desktop summary */}
          <aside aria-labelledby="checkout-summary-heading" className={cn(card, "hidden lg:sticky lg:top-28 lg:block")}>
            <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4">
              <h2 id="checkout-summary-heading" className="m-0 text-base font-semibold text-black">Order summary</h2>
              <span className="text-xs font-light text-black">{formatNumber(cartItems.length, 0)} {cartItems.length === 1 ? "item" : "items"}</span>
            </div>
            <div className="grid gap-5 p-5">
              {currentStep !== 2 && <ItemList items={cartItems} />}
              <PriceRows {...summaryProps} isFree={isFree} />
            </div>
            <div className="grid gap-2 border-t border-black/[0.06] bg-primary-subtle/50 px-5 py-4 text-xs text-black">
              <p className="m-0 flex items-center gap-2"><LockKeyhole className="size-3.5 text-primary" aria-hidden="true" />Secure, encrypted payments</p>
              <p className="m-0 flex items-center gap-2"><Truck className="size-3.5 text-primary" aria-hidden="true" />Tracked delivery to your door</p>
              <p className="m-0 flex items-center gap-2"><Ban className="size-3.5 text-primary" aria-hidden="true" />No returns. Cancellation charges apply.</p>
            </div>
          </aside>
        </div>
      </div>

      <AddressModal
        show={showAddressModal}
        onHide={() => setShowAddressModal(false)}
        addresses={addresses || []}
        selectedAddress={selectedAddress}
        onSelectAddress={setSelectedAddress}
        onSaveAddress={handleSaveAddress}
        onDeleteAddress={handleDeleteAddress}
        customerProfile={profile}
      />
      <AddressFormDrawer
        open={addressFormOpen}
        onOpenChange={setAddressFormOpen}
        address={null}
        defaults={{ name: profile?.username || profile?.name || "", phone: profile?.contactNumber || "" }}
        onSubmit={handleSaveAddress}
      />
    </div>
  );
};

export default EnhancedCheckout;
