import * as React from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { controlClasses } from "./input";
import { popupClasses, itemClasses } from "./select";

const sizes = { sm: "h-9", md: "h-11", lg: "h-12 text-base" };

/**
 * Searchable dropdown. Type to filter, arrow keys to move, Enter to pick.
 * Values are plain strings; options are [{ value, label }].
 *
 *   <Combobox
 *     options={states}
 *     value={state}
 *     onValueChange={setState}
 *     placeholder="Search state"
 *   />
 */
const Combobox = React.forwardRef(function Combobox(
  {
    options = [],
    value,
    onValueChange,
    placeholder = "Search",
    emptyText = "No results found",
    size = "md",
    disabled,
    clearable = true,
    invalid,
    id,
    name,
    onBlur,
    className,
    "aria-invalid": ariaInvalid,
    "aria-describedby": describedBy,
    ...props
  },
  ref
) {
  const selected = React.useMemo(
    () => options.find((o) => o.value === value) ?? null,
    [options, value]
  );

  return (
    <ComboboxPrimitive.Root
      items={options}
      value={selected}
      onValueChange={(item) => onValueChange?.(item ? item.value : "")}
      itemToStringLabel={(item) => item?.label ?? ""}
      itemToStringValue={(item) => item?.value ?? ""}
      isItemEqualToValue={(a, b) => a?.value === b?.value}
      disabled={disabled}
      name={name}
      {...props}
    >
      <div className={cn("relative w-full", className)}>
        <ComboboxPrimitive.Input
          ref={ref}
          id={id}
          placeholder={placeholder}
          onBlur={onBlur}
          aria-invalid={invalid || ariaInvalid || undefined}
          aria-describedby={describedBy}
          className={cn(controlClasses, sizes[size], "pr-16 pl-3.5")}
        />
        <div className="absolute top-1/2 right-1.5 flex -translate-y-1/2 items-center">
          {clearable && selected && !disabled && (
            <ComboboxPrimitive.Clear
              className="flex size-8 cursor-pointer items-center justify-center rounded-md text-black/50 hover:bg-muted hover:text-black"
              aria-label="Clear"
            >
              <X className="size-4" />
            </ComboboxPrimitive.Clear>
          )}
          <ComboboxPrimitive.Trigger
            className="flex size-8 cursor-pointer items-center justify-center rounded-md text-black/60 hover:bg-muted"
            aria-label="Show options"
          >
            <ChevronDown className="size-4" />
          </ComboboxPrimitive.Trigger>
        </div>
      </div>
      <ComboboxPrimitive.Portal>
        <ComboboxPrimitive.Positioner sideOffset={6} align="start" className="z-50">
          <ComboboxPrimitive.Popup
            className={cn(popupClasses, "max-h-[min(18rem,var(--available-height))] w-(--anchor-width) max-w-(--available-width)")}
          >
            <ComboboxPrimitive.Empty className="px-2.5 py-3 text-center text-sm font-light text-black empty:hidden">
              {emptyText}
            </ComboboxPrimitive.Empty>
            <ComboboxPrimitive.List>
              {(item) => (
                <ComboboxPrimitive.Item key={item.value} value={item} disabled={item.disabled} className={itemClasses}>
                  <span className="truncate">{item.label}</span>
                  <ComboboxPrimitive.ItemIndicator className="absolute right-2.5 flex text-primary">
                    <Check className="size-4" />
                  </ComboboxPrimitive.ItemIndicator>
                </ComboboxPrimitive.Item>
              )}
            </ComboboxPrimitive.List>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </ComboboxPrimitive.Root>
  );
});

export { Combobox };
