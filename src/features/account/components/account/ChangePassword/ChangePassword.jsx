import { useState } from "react";
import { Check, CircleAlert, CircleCheck, Eye, EyeOff, KeyRound, LockKeyhole, ShieldCheck } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { changePassword } from "../../../../../redux/slices/userSlice";
import { Button, PremiumIcon } from "@/components/ui";
import { controlClasses } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const card = "rounded-card border border-black/[0.06] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]";

export default function ChangePassword() {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.user);

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [show, setShow] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const toggleShow = (field) => {
    setShow((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setSuccess(false);
    setErrors((prev) => ({ ...prev, [name]: "", submit: "" }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.currentPassword) newErrors.currentPassword = "Current password is required";

    if (!formData.newPassword) {
      newErrors.newPassword = "New password is required";
    } else if (formData.newPassword.length < 8) {
      newErrors.newPassword = "Password must be at least 8 characters";
    } else if (!/[A-Z]/.test(formData.newPassword)) {
      newErrors.newPassword = "Must contain one uppercase letter";
    } else if (!/[0-9]/.test(formData.newPassword)) {
      newErrors.newPassword = "Must contain one number";
    } else if (!/[^A-Za-z0-9]/.test(formData.newPassword)) {
      newErrors.newPassword = "Must contain one special character";
    }

    if (formData.confirmPassword !== formData.newPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await dispatch(
        changePassword({
          oldPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        })
      ).unwrap();

      setSuccess(true);
      setFormData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setShow({ current: false, new: false, confirm: false });
    } catch (err) {
      setErrors({ submit: typeof err === "string" ? err : err?.message || "Failed to change password" });
    }
  };

  const strength = {
    length: formData.newPassword.length >= 8,
    upper: /[A-Z]/.test(formData.newPassword),
    number: /[0-9]/.test(formData.newPassword),
    special: /[^A-Za-z0-9]/.test(formData.newPassword),
  };

  const fields = [
    { key: "current", name: "currentPassword", label: "Current password", autocomplete: "current-password" },
    { key: "new", name: "newPassword", label: "New password", autocomplete: "new-password" },
    { key: "confirm", name: "confirmPassword", label: "Confirm new password", autocomplete: "new-password" },
  ];
  const requirements = [
    [strength.length, "At least 8 characters"],
    [strength.upper, "One uppercase letter"],
    [strength.number, "One number"],
    [strength.special, "One special character"],
  ];
  const metCount = requirements.filter(([met]) => met).length;
  const confirmMatches = Boolean(formData.confirmPassword) && formData.confirmPassword === formData.newPassword;

  return (
    <div className="space-y-4">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-card bg-[linear-gradient(135deg,#111_0%,#1d1d1d_55%,color-mix(in_srgb,var(--color-primary)_55%,#111)_130%)] px-5 py-6 sm:px-7 sm:py-7">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-10 size-72 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-primary)_35%,transparent),transparent_70%)]"
        />
        <div className="relative flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-white ring-1 ring-white/15 backdrop-blur">
            <ShieldCheck className="size-6" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="m-0 text-xs font-semibold tracking-[0.18em] text-white uppercase">Account security</p>
            <h1 className="m-0 mt-1 text-xl font-semibold text-white sm:text-2xl">Change password</h1>
            <p className="m-0 mt-1 text-sm font-normal text-white">Choose a password you don&apos;t use on other sites.</p>
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit} noValidate className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className={cn(card, "min-w-0 p-4 sm:p-6")}>
          {success && (
            <p role="status" className="m-0 mb-5 flex items-center gap-2.5 rounded-xl border border-success/30 bg-success-soft px-3.5 py-3 text-sm font-semibold text-black">
              <CircleCheck className="size-4.5 shrink-0 text-success" aria-hidden="true" />
              Password updated. Use it the next time you sign in.
            </p>
          )}
          {errors.submit && (
            <p role="alert" className="m-0 mb-5 flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive-soft px-3.5 py-3 text-sm font-semibold text-black">
              <CircleAlert className="size-4.5 shrink-0 text-destructive" aria-hidden="true" />
              {errors.submit}
            </p>
          )}

          <div className="grid gap-5">
            {fields.map(({ key, name, label, autocomplete }) => {
              const VisibilityIcon = show[key] ? EyeOff : Eye;
              const FieldIcon = key === "current" ? LockKeyhole : KeyRound;
              const describedBy = errors[name] ? `${name}-error` : key === "new" ? "password-requirements" : undefined;
              return (
                <div key={name} className={cn(key === "new" && "border-t border-black/[0.06] pt-5")}>
                  <label htmlFor={name} className="mb-1.5 block text-sm font-semibold text-black">
                    {label}
                  </label>
                  <div className="relative">
                    <FieldIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-black" strokeWidth={1.75} aria-hidden="true" />
                    <input
                      id={name}
                      name={name}
                      type={show[key] ? "text" : "password"}
                      autoComplete={autocomplete}
                      value={formData[name]}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors[name])}
                      aria-describedby={describedBy}
                      className={cn(
                        controlClasses,
                        "h-11 w-full pr-12 pl-10 text-sm text-black",
                        errors[name] && "border-destructive focus:ring-destructive/15"
                      )}
                    />
                    <button
                      type="button"
                      aria-label={`${show[key] ? "Hide" : "Show"} ${label.toLowerCase()}`}
                      onClick={() => toggleShow(key)}
                      className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg bg-transparent text-black transition-colors hover:bg-black/[0.05]"
                    >
                      <VisibilityIcon className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>
                  {key === "new" && formData.newPassword && (
                    <div className="mt-2 flex items-center gap-2" aria-hidden="true">
                      <div className="grid flex-1 grid-cols-4 gap-1">
                        {requirements.map(([, req], index) => (
                          <span key={req} className={cn("h-1 rounded-full transition-colors", index < metCount ? "bg-black" : "bg-black/10")} />
                        ))}
                      </div>
                      <span className="w-14 text-right text-xs font-semibold text-black">
                        {["Weak", "Weak", "Fair", "Good", "Strong"][metCount]}
                      </span>
                    </div>
                  )}
                  {key === "confirm" && confirmMatches && !errors[name] && (
                    <p className="m-0 mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-success">
                      <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                      Passwords match
                    </p>
                  )}
                  {errors[name] && (
                    <p id={`${name}-error`} role="alert" className="m-0 mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-destructive">
                      <CircleAlert className="size-3.5" aria-hidden="true" />
                      {errors[name]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-black/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="m-0 text-xs font-normal text-black">You&apos;ll stay signed in on this device.</p>
            <Button type="submit" variant="dark" disabled={loading} glass className="w-full sm:w-auto">
              <ShieldCheck aria-hidden="true" />
              {loading ? "Updating password…" : "Update password"}
            </Button>
          </div>
        </div>

        <aside id="password-requirements" className={cn(card, "p-4 sm:p-5 lg:sticky lg:top-[8.5rem]")}>
          <div className="flex items-center gap-3">
            <PremiumIcon icon={LockKeyhole} tone="silver" size="sm" className="size-9" />
            <div>
              <h2 className="m-0 text-sm font-semibold text-black">Password must have</h2>
              <p className="m-0 text-xs font-normal text-black">
                {metCount} of {requirements.length} done
              </p>
            </div>
          </div>
          <ul className="m-0 mt-4 grid list-none gap-2.5 p-0">
            {requirements.map(([met, label]) => (
              <li key={label} className="flex items-center gap-2.5 text-sm font-normal text-black">
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full transition-colors duration-200",
                    met ? "bg-black text-white" : "bg-white ring-1 ring-black/15"
                  )}
                >
                  {met && <Check className="size-3" strokeWidth={3} />}
                </span>
                <span className="sr-only">{met ? "Met: " : "Required: "}</span>
                <span className={cn(met && "font-semibold")}>{label}</span>
              </li>
            ))}
          </ul>
          <p className="m-0 mt-4 rounded-xl bg-black/[0.03] px-3 py-2.5 text-xs font-normal text-black">
            Tip: a short phrase with a number and symbol, like “Silver@Masi160”, is easy to remember.
          </p>
        </aside>
      </form>
    </div>
  );
}
