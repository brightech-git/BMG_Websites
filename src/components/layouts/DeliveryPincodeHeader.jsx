import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, ChevronDown, MapPin, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { usePincode } from "../../context/pinocde/PincodeContext";
import { checkPincodeService } from "../../features/address/api/pincodeChecking";
import { Alert, Button, Dialog, DialogContent, Input } from "@/components/ui";

// const PERKS = [
//   { icon: Truck, text: "Delivery timelines for your area" },
//   { icon: PackageCheck, text: "Secure, tamper-proof packaging" },
//   { icon: ShieldCheck, text: "Accurate shipping at checkout" },
// ];

function useIsPhone() {
  const query = "(max-width: 640px)";
  const [isPhone, setIsPhone] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setIsPhone(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return isPhone;
}

/**
 * "Deliver to" chip in the header + the PIN code dialog
 * (centred dialog on desktop, bottom sheet on phones).
 */
export default function DeliveryPincodeHeader() {
  const { pincode, pincodeData, updatePincode } = usePincode();
  const isPhone = useIsPhone();
  const inputRef = useRef(null);
  const pendingRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function handleOpenChange(next) {
    if (next) {
      setDraft(pincode || "");
      setError("");
      setSaved(false);
    } else {
      pendingRef.current = null;
      setIsChecking(false);
    }
    setOpen(next);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (pendingRef.current) return;
    if (!/^\d{6}$/.test(draft)) {
      setError("Enter a valid 6-digit PIN code.");
      inputRef.current?.focus();
      return;
    }

    const request = {};
    pendingRef.current = request;
    setError("");
    setIsChecking(true);

    try {
      const response = await checkPincodeService(draft);
      if (pendingRef.current !== request) return;
      if (response?.status !== true) {
        setError(response?.message || "Sorry, we don't deliver to this PIN code yet.");
        return;
      }
      await updatePincode(draft, {
        pincode: draft,
        serviceable: true,
        services: response.data || [],
        checkedAt: new Date().toISOString(),
      });
      if (pendingRef.current === request) {
        setSaved(true);
        setTimeout(() => setOpen(false), 900);
      }
    } catch {
      if (pendingRef.current === request) setError("Couldn't check delivery right now. Please try again.");
    } finally {
      if (pendingRef.current === request) {
        pendingRef.current = null;
        setIsChecking(false);
      }
    }
  }

  const serviceable = Boolean(pincode && pincodeData?.serviceable);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <button
        type="button"
        onClick={() => handleOpenChange(true)}
        aria-haspopup="dialog"
        className="group flex h-11 cursor-pointer items-center gap-2.5 rounded-full border border-border bg-background py-1 pr-3 pl-1.5 text-left font-sans transition-colors hover:border-primary/60 hover:bg-primary-subtle max-[991px]:h-9 max-[991px]:w-full max-[991px]:rounded-lg max-[991px]:border-0 max-[991px]:bg-primary-subtle max-[991px]:pl-2.5"
      >
        <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary max-[991px]:size-auto max-[991px]:bg-transparent">
          <MapPin className="size-4" strokeWidth={1.75} aria-hidden="true" />
          {serviceable && (
            <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-white bg-success max-[991px]:hidden" aria-hidden="true" />
          )}
        </span>
        <span className="grid gap-0.5 leading-tight whitespace-nowrap max-[991px]:flex max-[991px]:flex-1 max-[991px]:items-baseline max-[991px]:gap-1.5">
          <span className="text-[11px] font-light text-black">Deliver to</span>
          <span className="text-sm font-semibold text-black max-[991px]:text-xs">{pincode || "Enter PIN code"}</span>
        </span>
        <ChevronDown className="size-4 text-black/50 transition-transform group-hover:translate-y-px" strokeWidth={1.75} aria-hidden="true" />
      </button>

      <DialogContent
        side={isPhone ? "bottom" : "center"}
        className="sm:max-w-md"
        title="Where should we deliver?"
        description="Enter your PIN code to see delivery options for your area."
      >
        {saved ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-success-soft text-success">
              <CheckCircle2 className="size-7" />
            </span>
            <p className="m-0 text-sm font-semibold text-black">We deliver to {draft}</p>
            <p className="m-0 text-xs font-light text-black">Your PIN code is saved for this device.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="grid gap-2 pb-[env(safe-area-inset-bottom)]">
            <div className="felx gap-2 ">
              <div className="flex gap-2 flex-row items-center">
              <label htmlFor="header-pincode" className="text-xs min-w-[80px] font-medium text-black">
                PIN code
              </label>
              <Input
                ref={inputRef}
                id="header-pincode"
                size="sm"
                inputMode="numeric"
                autoComplete="postal-code"
                autoFocus
                placeholder="e.g. 625001"
                value={draft}
                readOnly={isChecking}
                invalid={Boolean(error)}
                aria-describedby={error ? "header-pincode-error" : undefined}
                startIcon={<MapPin className="text-primary" strokeWidth={1.75} />}
                className="text-base  font-medium tracking-[0.2em] max-w-[180px] placeholder:tracking-normal"
                onChange={(event) => {
                  setDraft(event.target.value.replace(/\D/g, "").slice(0, 6));
                  setError("");
                }}
              />
              
            </div>
              {error && (
                <div id="header-pincode-error">
                  <Alert variant="error">{error}</Alert>
                </div>
              )}
              {!error && pincode && (
                <p className="mt-3 text-xs font-light text-black">
                  Currently delivering to <span className="font-semibold">{pincode}</span>
                </p>
              )}
              

              </div>
            <Button type="submit" size="sm" block loading={isChecking} disabled={draft.length !== 6 && !isChecking} >
              {isChecking ? "Checking delivery" : "Check delivery"}
              {!isChecking && <ArrowRight />}
            </Button>
{/* 
            <ul className="m-0 grid list-none gap-2.5 rounded-control bg-primary-subtle p-4">
              {PERKS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5 text-xs text-black">
                  <Icon className="size-4 shrink-0 text-primary" strokeWidth={1.75} />
                  {text}
                </li>
              ))}
            </ul> */}
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
