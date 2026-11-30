import * as React from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { controlClasses } from "./input";

const sizes = { sm: "h-9", md: "h-11", lg: "h-12 text-base" };

export const popupClasses =
  "z-50 overflow-y-auto rounded-control bg-white p-1 font-sans text-sm text-black shadow-popover outline-none origin-(--transform-origin) transition-[opacity,scale] duration-100 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0";

export const itemClasses =
  "relative flex w-full cursor-pointer items-center gap-2 rounded-md py-2 pr-8 pl-2.5 outline-none select-none data-highlighted:bg-primary-soft data-selected:font-medium data-disabled:pointer-events-none data-disabled:opacity-50";

const SelectRoot = SelectPrimitive.Root;

const SelectTrigger = React.forwardRef(function SelectTrigger({ className, size = "md", children, ...props }, ref) {
  return (
    <SelectPrimitive.Trigger
      ref={ref}
      data-slot="select-trigger"
      className={cn(
        controlClasses,
        sizes[size],
        "flex cursor-pointer items-center justify-between gap-2 pr-3 pl-3.5 text-left data-popup-open:border-primary data-popup-open:ring-3 data-popup-open:ring-ring/25",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="flex text-black/60">
        <ChevronDown className="size-4" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
});

function SelectValue({ className, ...props }) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("truncate data-placeholder:font-light data-placeholder:text-black/40", className)}
      {...props}
    />
  );
}

function SelectContent({ className, children, sideOffset = 6, align = "start", ...props }) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner sideOffset={sideOffset} align={align} alignItemWithTrigger={false} className="z-50">
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(popupClasses, "max-h-(--available-height) min-w-(--anchor-width)", className)}
          {...props}
        >
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

function SelectItem({ className, children, ...props }) {
  return (
    <SelectPrimitive.Item data-slot="select-item" className={cn(itemClasses, className)} {...props}>
      <SelectPrimitive.ItemText className="truncate">{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2.5 flex text-primary">
        <Check className="size-4" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

function SelectGroupLabel({ className, ...props }) {
  return (
    <SelectPrimitive.GroupLabel
      className={cn("px-2.5 pt-2 pb-1 text-xs font-semibold tracking-wide text-black uppercase", className)}
      {...props}
    />
  );
}

/**
 * Ready-made styled dropdown.
 *
 *   <Select
 *     options={[{ value: "damaged", label: "Item damaged" }, ...]}
 *     value={reason}
 *     onValueChange={setReason}
 *     placeholder="Choose a reason"
 *   />
 */
const Select = React.forwardRef(function Select(
  { options = [], value, defaultValue, onValueChange, placeholder = "Select", size, disabled, name, id, className, invalid, "aria-invalid": ariaInvalid, "aria-describedby": describedBy, ...props },
  ref
) {
  return (
    <SelectRoot
      items={options}
      value={value === undefined ? undefined : value ?? null}
      defaultValue={defaultValue}
      onValueChange={(v) => onValueChange?.(v)}
      disabled={disabled}
      name={name}
      {...props}
    >
      <SelectTrigger ref={ref} id={id} size={size} className={className} aria-invalid={invalid || ariaInvalid || undefined} aria-describedby={describedBy}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </SelectRoot>
  );
});

export { Select, SelectRoot, SelectTrigger, SelectValue, SelectContent, SelectItem, SelectGroupLabel };
