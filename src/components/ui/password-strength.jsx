import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const CHECKS = [
  { key: "length", label: "6+ characters", test: (v) => v.length >= 6 },
  { key: "upper", label: "Uppercase", test: (v) => /[A-Z]/.test(v) },
  { key: "lower", label: "Lowercase", test: (v) => /[a-z]/.test(v) },
  { key: "number", label: "Number", test: (v) => /\d/.test(v) },
];

const LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"];

/**
 * Brand-coloured strength meter with a checklist of the password rules.
 *   <PasswordStrength value={password} />
 */
function PasswordStrength({ value = "", className, showChecklist = true }) {
  const passed = CHECKS.filter((c) => c.test(value)).length;
  const score = value ? passed + (value.length >= 10 ? 1 : 0) : 0; // 0..5
  if (!value) return null;
  return (
    <div className={cn("grid gap-2 font-sans", className)} aria-live="polite">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className={cn("h-1 flex-1 rounded-full bg-black/10 transition-colors", i <= score && "bg-primary")}
            />
          ))}
        </div>
        <span className="min-w-16 text-right text-xs font-medium text-black">{LABELS[Math.max(0, score - 1)]}</span>
      </div>
      {showChecklist && (
        <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
          {CHECKS.map((c) => {
            const ok = c.test(value);
            return (
              <li key={c.key} className={cn("flex items-center gap-1 text-xs text-black", ok ? "font-medium" : "font-light opacity-60")}>
                <Check className={cn("size-3", ok ? "text-primary" : "text-black/30")} strokeWidth={3} />
                {c.label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export { PasswordStrength };
