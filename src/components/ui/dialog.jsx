import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogClose = DialogPrimitive.Close;

const backdrop =
  "fixed inset-0 z-[1000] bg-black/50 transition-opacity duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0";

const sides = {
  center:
    "top-1/2 left-1/2 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-card data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 max-h-[calc(100dvh-2rem)]",
  right:
    "inset-y-0 right-0 h-dvh w-full max-w-md data-starting-style:translate-x-full data-ending-style:translate-x-full",
  left:
    "inset-y-0 left-0 h-dvh w-full max-w-md data-starting-style:-translate-x-full data-ending-style:-translate-x-full",
  bottom:
    "inset-x-0 bottom-0 max-h-[90dvh] w-full rounded-t-card data-starting-style:translate-y-full data-ending-style:translate-y-full",
};

/**
 * Modal content. `side="center"` (default) is a dialog; "right" / "left" /
 * "bottom" turn it into a sheet (cart drawer, mobile filters).
 *
 *   <Dialog open={open} onOpenChange={setOpen}>
 *     <DialogContent title="Add address" description="...">...</DialogContent>
 *   </Dialog>
 */
function DialogContent({ className, children, side = "center", title, description, showClose = true, footer, ...props }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className={backdrop} />
      <DialogPrimitive.Popup
        className={cn(
          "fixed z-[1001] flex flex-col bg-white font-sans text-black shadow-popover outline-none transition-[opacity,scale,translate] duration-200",
          sides[side],
          className
        )}
        {...props}
      >
        {(title || showClose) && (
          <div className="flex items-start justify-between gap-2 border-b border-border px-3 py-2">
            <div className="grid gap-1">
              {title && <DialogPrimitive.Title className="text-lg font-semibold text-black">{title}</DialogPrimitive.Title>}
              {description && (
                <DialogPrimitive.Description className="text-xs font-light text-black">{description}</DialogPrimitive.Description>
              )}
            </div>
            {showClose && (
              <DialogPrimitive.Close
                aria-label="Close"
                className="-mt-1 -mr-2 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-black hover:bg-muted"
              >
                <X className="size-5" />
              </DialogPrimitive.Close>
            )}
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-3 py-2">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-border px-5 py-4">{footer}</div>}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  );
}

export { Dialog, DialogTrigger, DialogClose, DialogContent };
