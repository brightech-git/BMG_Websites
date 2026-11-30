import { useEffect, useState } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { LogOut, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

function useIsPhone() {
  const query = "(max-width: 640px)";
  const [isPhone, setIsPhone] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setIsPhone(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return isPhone;
}

/**
 * Log out confirmation. A centred dialog on larger screens and a bottom
 * sheet on phones. Keeps the old props (isOpen, onClose, onConfirm, title,
 * message, confirmText, cancelText, icon) so existing callers keep working.
 */
const LogoutModal = ({
  isOpen = false,
  onClose = () => {},
  onConfirm = () => {},
  title = "Log out?",
  message = "You can log back in any time to see your orders, wishlist and cart.",
  confirmText = "Log out",
  cancelText = "Stay logged in",
  icon,
}) => {
  const isPhone = useIsPhone();

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-[1000] bg-black/50 backdrop-blur-[2px] transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0" />
        <DialogPrimitive.Popup
          className={cn(
            "fixed z-[1001] w-full overflow-hidden bg-white font-sans text-black shadow-popover outline-none transition-[opacity,scale,translate] duration-200",
            isPhone
              ? "inset-x-0 bottom-0 rounded-t-[1.5rem] pb-[env(safe-area-inset-bottom)] data-starting-style:translate-y-full data-ending-style:translate-y-full"
              : "top-1/2 left-1/2 max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-[1.25rem] data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0"
          )}
        >
          {/* soft brand glow behind the icon */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-primary-subtle to-white"
          />

          {isPhone && (
            <div aria-hidden="true" className="relative mx-auto mt-2.5 h-1 w-10 rounded-full bg-black/15" />
          )}

          <DialogPrimitive.Close
            aria-label="Close"
            className="absolute top-3 right-3 z-10 flex size-9 cursor-pointer items-center justify-center rounded-full text-black transition-colors hover:bg-black/5"
          >
            <X className="size-[1.125rem]" strokeWidth={1.75} />
          </DialogPrimitive.Close>

          <div className="relative px-6 pt-8 pb-6 text-center sm:px-7">
            <div className="mx-auto flex size-[4.5rem] items-center justify-center rounded-full bg-white shadow-[0_8px_24px_-8px_color-mix(in_srgb,var(--color-primary)_55%,transparent)] ring-1 ring-primary/15">
              <div className="flex size-14 items-center justify-center rounded-full bg-primary text-white">
                {icon ?? <LogOut className="size-6 translate-x-px" strokeWidth={1.75} />}
              </div>
            </div>

            <DialogPrimitive.Title className="mt-5 text-xl font-semibold tracking-tight text-black">
              {title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="mx-auto mt-2 max-w-[18rem] text-sm leading-relaxed font-light text-black">
              {message}
            </DialogPrimitive.Description>

            <div className="mt-7 grid gap-2.5">
              <Button size="lg" block onClick={handleConfirm} autoFocus>
                <LogOut strokeWidth={1.75} aria-hidden="true" />
                {confirmText}
              </Button>
              <Button size="lg" variant="outline" block onClick={onClose}>
                {cancelText}
              </Button>
            </div>

            <p className="mt-5 flex items-center justify-center gap-1.5 text-xs font-light text-black">
              <ShieldCheck className="size-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
              This ends your session on this device.
            </p>
          </div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

export default LogoutModal;
