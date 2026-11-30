import * as React from "react";
import { useController } from "react-hook-form";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

/**
 * Layout for one form control: label, control, hint and error message, with
 * the aria wiring (htmlFor, aria-describedby, aria-invalid) done for you.
 * Works on its own (pass `error`), or inside the RHF fields below.
 *
 *   <Field label="Pincode" required error={errors.pincode}>
 *     {(p) => <Input {...p} />}
 *   </Field>
 */
function Field({ label, required, description, error, className, children, id: idProp, orientation = "vertical" }) {
  const autoId = React.useId();
  const id = idProp ?? autoId;
  const message = typeof error === "string" ? error : error?.message;
  const describedBy = [description && `${id}-hint`, message && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const controlProps = { id, "aria-describedby": describedBy, invalid: !!message, "aria-invalid": message ? true : undefined };

  // "horizontal": label beside the control from the lg breakpoint up (stacked on smaller screens).
  const horizontal = orientation === "horizontal";
  return (
    <div
      data-slot="field"
      data-orientation={orientation}
      className={cn(
        "grid gap-1.5 font-sans",
        horizontal && "lg:grid-cols-[10rem_1fr] lg:items-start lg:gap-x-5",
        className
      )}
    >
      {label ? (
        <Label htmlFor={id} required={required} className={cn(horizontal && "lg:min-h-11 lg:py-0")}>
          {label}
        </Label>
      ) : (
        horizontal && <span className="hidden lg:block" />
      )}
      <div className="grid min-w-0 gap-1.5">
        {typeof children === "function" ? children(controlProps) : children}
        {description && !message && (
          <p id={`${id}-hint`} className="m-0 text-xs font-light text-black">
            {description}
          </p>
        )}
        {message && (
          <p id={`${id}-error`} role="alert" className="m-0 text-xs font-medium text-destructive">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Connects any control to react-hook-form and renders it inside <Field>.
 * `render` receives { field, controlProps } and returns the control.
 * Used by the ready-made fields; reach for it directly for one-off controls.
 */
function FormControlField({ control, name, rules, label, required, description, className, orientation, render }) {
  const { field, fieldState } = useController({ control, name, rules });
  return (
    <Field label={label} required={required} description={description} error={fieldState.error} className={className} orientation={orientation}>
      {(controlProps) => render({ field, controlProps })}
    </Field>
  );
}

export { Field, FormControlField };
