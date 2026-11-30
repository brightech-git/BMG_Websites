import * as React from "react";
import { cva } from "class-variance-authority";
import { AlertCircle, CheckCircle2, Info, Loader2, PackageOpen } from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------------- Badge ---------------- */
const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-sans text-xs font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        primary: "bg-primary text-white",
        soft: "bg-primary-soft text-black",
        dark: "bg-black text-white",
        outline: "border border-black/20 bg-white text-black",
        success: "bg-success-soft text-success",
        destructive: "bg-destructive-soft text-destructive",
      },
    },
    defaultVariants: { variant: "soft" },
  }
);

function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

/* ---------------- Alert ---------------- */
const alertIcons = { info: Info, success: CheckCircle2, error: AlertCircle };
const alertStyles = {
  info: "border-primary/40 bg-primary-subtle [&>svg]:text-primary",
  success: "border-success/30 bg-success-soft [&>svg]:text-success",
  error: "border-destructive/30 bg-destructive-soft [&>svg]:text-destructive",
};

/** Inline message box. variant: "info" | "success" | "error". */
function Alert({ variant = "info", title, children, action, className }) {
  const Icon = alertIcons[variant];
  return (
    <div role={variant === "error" ? "alert" : "status"} className={cn("flex gap-3 rounded-control border p-4 font-sans text-sm text-black", alertStyles[variant], className)}>
      <Icon className="mt-0.5 size-5 shrink-0" />
      <div className="grid flex-1 gap-1">
        {title && <p className="font-semibold text-black">{title}</p>}
        {children && <div className="font-light text-black">{children}</div>}
      </div>
      {action}
    </div>
  );
}

/* ---------------- Spinner ---------------- */
function Spinner({ className, label = "Loading" }) {
  return <Loader2 role="status" aria-label={label} className={cn("size-5 animate-ui-spin text-primary", className)} />;
}

/* ---------------- Skeleton ---------------- */
function Skeleton({ className, ...props }) {
  return <div className={cn("animate-pulse rounded-control bg-black/[0.06]", className)} {...props} />;
}

/* ---------------- Empty state ---------------- */
/** Empty / no-results state, e.g. empty cart or wishlist. */
function EmptyState({ icon: Icon = PackageOpen, title, description, action, className }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 px-6 py-12 text-center font-sans", className)}>
      <span className="flex size-14 items-center justify-center rounded-full bg-primary-soft text-primary">
        <Icon className="size-7" />
      </span>
      {title && <p className="text-base font-semibold text-black">{title}</p>}
      {description && <p className="max-w-sm text-sm font-light text-black">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/* ---------------- Card ---------------- */
function Card({ className, ...props }) {
  return <div className={cn("rounded-card border border-border bg-white font-sans text-black", className)} {...props} />;
}
function CardHeader({ className, title, description, action, children }) {
  return (
    <div className={cn("flex items-start justify-between gap-4 border-b border-border px-5 py-4", className)}>
      <div className="grid gap-1">
        {title && <h3 className="m-0 font-sans text-base font-semibold text-black">{title}</h3>}
        {description && <p className="text-sm font-light text-black">{description}</p>}
        {children}
      </div>
      {action}
    </div>
  );
}
function CardContent({ className, ...props }) {
  return <div className={cn("px-5 py-4", className)} {...props} />;
}

export { Badge, badgeVariants, Alert, Spinner, Skeleton, EmptyState, Card, CardHeader, CardContent };
