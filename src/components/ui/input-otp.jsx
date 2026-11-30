import * as React from "react";
import { OTPInput, OTPInputContext, REGEXP_ONLY_DIGITS } from "input-otp";
import { cn } from "@/lib/utils";

/**
 * One-time-password input. Digits only, paste and SMS autofill supported.
 *
 *   <InputOTP length={6} value={otp} onChange={setOtp} />
 */
const InputOTP = React.forwardRef(function InputOTP(
  { length = 6, className, containerClassName, invalid, ...props },
  ref
) {
  return (
    <OTPInput
      ref={ref}
      maxLength={length}
      pattern={REGEXP_ONLY_DIGITS}
      inputMode="numeric"
      autoComplete="one-time-code"
      containerClassName={cn("flex items-center gap-2 has-disabled:opacity-50", containerClassName)}
      className={cn("disabled:cursor-not-allowed", className)}
      aria-invalid={invalid || undefined}
      render={({ slots }) =>
        slots.map((slot, i) => <InputOTPSlot key={i} slot={slot} invalid={invalid} />)
      }
      {...props}
    />
  );
});

/** One digit box. Gets its state from `slot` (render prop) or from context by `index`. */
function InputOTPSlot({ slot, index, invalid, className }) {
  const ctx = React.useContext(OTPInputContext);
  const { char, hasFakeCaret, isActive } = slot ?? ctx?.slots?.[index] ?? {};
  return (
    <div
      data-active={isActive || undefined}
      className={cn(
        "relative flex size-11 items-center justify-center rounded-control border border-input bg-white font-sans text-lg font-medium text-black shadow-control transition-[border-color,box-shadow] sm:size-12",
        isActive && "z-10 border-primary ring-3 ring-ring/25",
        invalid && "border-destructive",
        className
      )}
    >
      {char}
      {hasFakeCaret && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="h-5 w-px animate-caret-blink bg-black" />
        </span>
      )}
    </div>
  );
}

export { InputOTP, InputOTPSlot };
