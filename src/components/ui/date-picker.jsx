import * as React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import dayjs from "dayjs";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import { controlClasses } from "./input";
import { popupClasses } from "./select";

const sizes = { sm: "h-9", md: "h-11", lg: "h-12 text-base" };

/**
 * Date picker. Value is an ISO date string "YYYY-MM-DD" (or "").
 *
 *   <DatePicker value={date} onChange={setDate} minDate={new Date()} />
 */
const DatePicker = React.forwardRef(function DatePicker(
  { value, onChange, placeholder = "Select a date", minDate, maxDate, disabled, size = "md", invalid, id, className, format = "DD MMM YYYY" },
  ref
) {
  const [open, setOpen] = React.useState(false);
  const selected = value ? dayjs(value).toDate() : undefined;
  const hidden = [minDate && { before: minDate }, maxDate && { after: maxDate }].filter(Boolean);

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger
        ref={ref}
        id={id}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className={cn(controlClasses, sizes[size], "flex cursor-pointer items-center justify-between gap-2 px-3.5 text-left", className)}
      >
        <span className={cn(!selected && "font-light text-black/40")}>{selected ? dayjs(selected).format(format) : placeholder}</span>
        <CalendarDays className="size-4 text-black/60" />
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner sideOffset={6} align="start" className="z-50">
          <PopoverPrimitive.Popup className={cn(popupClasses, "bmg-calendar p-3")}>
            <DayPicker
              mode="single"
              selected={selected}
              defaultMonth={selected ?? minDate}
              disabled={hidden}
              onSelect={(d) => {
                onChange?.(d ? dayjs(d).format("YYYY-MM-DD") : "");
                setOpen(false);
              }}
            />
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
});

export { DatePicker };
