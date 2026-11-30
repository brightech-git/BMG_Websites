import * as React from "react";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { NativeSelect } from "@/components/ui/native-select";
import { Combobox } from "@/components/ui/combobox";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioOption } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { InputOTP } from "@/components/ui/input-otp";
import { DatePicker } from "@/components/ui/date-picker";
import { FormControlField } from "./field";



const shared = (p) => ({ label: p.label, required: p.required, description: p.description, className: p.className, control: p.control, name: p.name, rules: p.rules, orientation: p.orientation });

/* ---------------- Text ---------------- */
const textTransforms = {
  none: (v) => v,
  uppercase: (v) => v.toUpperCase(),
  capitalize: (v) => v.replace(/(^|\s)\S/g, (c) => c.toUpperCase()),
};

/** Text input. `transform`: "none" | "uppercase" (e.g. GST) | "capitalize" (names). */
function TextField({ placeholder, disabled, type = "text", transform = "none", maxLength, autoComplete, startIcon, inputMode, ...p }) {
  return (
    <FormControlField
      {...shared(p)}
      render={({ field, controlProps }) => (
        <Input
          {...controlProps}
          ref={field.ref}
          name={field.name}
          type={type}
          value={field.value ?? ""}
          onChange={(e) => field.onChange(textTransforms[transform](e.target.value))}
          onBlur={() => {
            if (typeof field.value === "string") field.onChange(field.value.trim());
            field.onBlur();
          }}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={maxLength}
          autoComplete={autoComplete}
          inputMode={inputMode}
          startIcon={startIcon}
        />
      )}
    />
  );
}

function PasswordField({ placeholder, disabled, autoComplete = "current-password", startIcon, ...p }) {
  return (
    <FormControlField
      {...shared(p)}
      render={({ field, controlProps }) => (
        <PasswordInput
          {...controlProps}
          {...field}
          value={field.value ?? ""}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          startIcon={startIcon}
        />
      )}
    />
  );
}

/* ---------------- Number ---------------- */
/** Common Indian numeric fields. Each preset sets the digit limit and keyboard. */
const numberPresets = {
  phone: { maxDigits: 10, autoComplete: "tel-national", placeholder: "10-digit mobile number", prefix: "+91" },
  pincode: { maxDigits: 6, autoComplete: "postal-code", placeholder: "6-digit pincode" },
  otp: { maxDigits: 6, autoComplete: "one-time-code" },
  quantity: { maxDigits: 3 },
};

/**
 * Digits-only input. Letters and symbols never land, the digit count is capped
 * while typing, and min / max are applied on blur. The stored value is a string
 * of digits (keeps leading zeros), or a number when `asNumber` is set.
 *
 *   <NumberField control={control} name="pincode" label="Pincode" preset="pincode" />
 *   <NumberField control={control} name="amount" label="Amount" allowDecimal decimalPlaces={2} asNumber />
 */
function NumberField({ preset, maxDigits, min, max, allowDecimal = false, decimalPlaces, asNumber = false, placeholder, disabled, prefix, startIcon, autoFocus, ...p }) {
  const cfg = { ...(preset ? numberPresets[preset] : {}) };
  const digitCap = maxDigits ?? cfg.maxDigits ?? (max != null ? String(Math.trunc(Math.abs(max))).length : undefined);
  const decimals = allowDecimal || decimalPlaces != null;
  const shownPrefix = prefix ?? cfg.prefix;

  const clean = (raw) => {
    let v = String(raw ?? "").replace(decimals ? /[^\d.]/g : /\D/g, "");
    if (decimals) {
      const [int, ...rest] = v.split(".");
      let frac = rest.join("");
      if (decimalPlaces != null) frac = frac.slice(0, decimalPlaces);
      v = (digitCap ? int.slice(0, digitCap) : int) + (v.includes(".") ? "." + frac : "");
    } else if (digitCap) {
      v = v.slice(0, digitCap);
    }
    if (max != null && v !== "" && Number(v) > max) v = String(max);
    return v;
  };

  const out = (v) => (asNumber ? (v === "" || v === "." ? null : Number(v)) : v);

  return (
    <FormControlField
      {...shared(p)}
      render={({ field, controlProps }) => (
        <Input
          {...controlProps}
          ref={field.ref}
          name={field.name}
          type="text"
          inputMode={decimals ? "decimal" : "numeric"}
          autoComplete={cfg.autoComplete}
          value={field.value ?? ""}
          onChange={(e) => field.onChange(out(clean(e.target.value)))}
          onBlur={() => {
            let v = clean(field.value);
            if (min != null && v !== "" && Number(v) < min) v = String(min);
            if (decimalPlaces != null && v !== "" && v !== ".") v = Number(v).toFixed(decimalPlaces);
            field.onChange(out(v));
            field.onBlur();
          }}
          placeholder={placeholder ?? cfg.placeholder}
          disabled={disabled}
          autoFocus={autoFocus}
          startIcon={
            startIcon || shownPrefix ? (
              <span className="flex items-center gap-2 text-sm font-medium text-black">
                {startIcon}
                {shownPrefix}
                {startIcon && shownPrefix && <span className="h-4 w-px bg-black/15" aria-hidden="true" />}
              </span>
            ) : undefined
          }
          className={startIcon && shownPrefix ? "pl-[5.25rem]" : shownPrefix ? "pl-12" : undefined}
        />
      )}
    />
  );
}

/* ---------------- Long text ---------------- */
function TextareaField({ placeholder, disabled, rows, maxLength, ...p }) {
  return (
    <FormControlField
      {...shared(p)}
      render={({ field, controlProps }) => (
        <div className="grid gap-1">
          <Textarea {...controlProps} {...field} value={field.value ?? ""} placeholder={placeholder} disabled={disabled} rows={rows} maxLength={maxLength} />
          {maxLength && (
            <span className="justify-self-end text-xs font-light text-black">
              {(field.value ?? "").length}/{maxLength}
            </span>
          )}
        </div>
      )}
    />
  );
}

/* ---------------- Choice ---------------- */
/** Styled dropdown. `native` uses the browser <select> (better for short lists on mobile). */
function SelectField({ options, placeholder, disabled, native = false, ...p }) {
  return (
    <FormControlField
      {...shared(p)}
      render={({ field, controlProps }) =>
        native ? (
          <NativeSelect {...controlProps} {...field} value={field.value ?? ""} options={options} placeholder={placeholder} disabled={disabled} />
        ) : (
          <Select
            {...controlProps}
            ref={field.ref}
            name={field.name}
            options={options}
            value={field.value ?? null}
            onValueChange={(v) => {
              field.onChange(v);
              field.onBlur();
            }}
            placeholder={placeholder}
            disabled={disabled}
          />
        )
      }
    />
  );
}

/** Searchable dropdown for long lists (state, city, post office). */
function ComboboxField({ options, placeholder, emptyText, disabled, ...p }) {
  return (
    <FormControlField
      {...shared(p)}
      render={({ field, controlProps }) => (
        <Combobox
          {...controlProps}
          ref={field.ref}
          name={field.name}
          options={options}
          value={field.value ?? ""}
          onValueChange={field.onChange}
          onBlur={field.onBlur}
          placeholder={placeholder}
          emptyText={emptyText}
          disabled={disabled}
        />
      )}
    />
  );
}

function CheckboxField({ label, description, disabled, className, ...p }) {
  return (
    <FormControlField
      {...shared({ ...p, className })}
      render={({ field, controlProps }) => (
        <Checkbox
          id={controlProps.id}
          aria-invalid={controlProps["aria-invalid"]}
          ref={field.ref}
          name={field.name}
          checked={!!field.value}
          onCheckedChange={(v) => field.onChange(v)}
          label={label}
          description={description}
          disabled={disabled}
          
        />
      )}
    />
  );
}

/** Radio list. `card` shows each option as a selectable tile (payment, delivery). */
function RadioField({ options = [], card = false, disabled, orientation = "vertical", ...p }) {
  return (
    <FormControlField
      {...shared(p)}
      render={({ field, controlProps }) => (
        <RadioGroup
          aria-describedby={controlProps["aria-describedby"]}
          value={field.value ?? ""}
          onValueChange={field.onChange}
          disabled={disabled}
          className={orientation === "horizontal" ? "flex flex-wrap gap-2" : undefined}
        >
          {options.map((o) => (
            <RadioOption key={o.value} value={o.value} label={o.label} description={o.description} card={card} disabled={o.disabled} />
          ))}
        </RadioGroup>
      )}
    />
  );
}

function SwitchField({ label, description, disabled, className, ...p }) {
  return (
    <FormControlField
      {...shared({ ...p, className })}
      render={({ field, controlProps }) => (
        <label htmlFor={controlProps.id} className="flex cursor-pointer items-center justify-between gap-4 text-sm text-black">
          <span className="grid gap-0.5">
            <span className="font-medium">{label}</span>
            {description && <span className="text-xs font-light">{description}</span>}
          </span>
          <Switch id={controlProps.id} ref={field.ref} checked={!!field.value} onCheckedChange={field.onChange} disabled={disabled} />
        </label>
      )}
    />
  );
}

function OtpField({ length = 6, disabled, onComplete, ...p }) {
  return (
    <FormControlField
      {...shared(p)}
      render={({ field, controlProps }) => (
        <InputOTP
          id={controlProps.id}
          invalid={controlProps.invalid}
          ref={field.ref}
          length={length}
          value={field.value ?? ""}
          onChange={field.onChange}
          onComplete={onComplete}
          disabled={disabled}
        />
      )}
    />
  );
}

function DateField({ placeholder, disabled, minDate, maxDate, ...p }) {
  return (
    <FormControlField
      {...shared(p)}
      render={({ field, controlProps }) => (
        <DatePicker
          id={controlProps.id}
          invalid={controlProps.invalid}
          ref={field.ref}
          value={field.value ?? ""}
          onChange={(v) => {
            field.onChange(v);
            field.onBlur();
          }}
          placeholder={placeholder}
          disabled={disabled}
          minDate={minDate}
          maxDate={maxDate}
        />
      )}
    />
  );
}

export {
  TextField,
  PasswordField,
  NumberField,
  TextareaField,
  SelectField,
  ComboboxField,
  CheckboxField,
  RadioField,
  SwitchField,
  OtpField,
  DateField,
};
