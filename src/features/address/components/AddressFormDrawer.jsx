import { useEffect, useMemo, useRef, useState } from "react";
import { Briefcase, CheckCircle2, Crosshair, Home, MapPin, UserRound } from "lucide-react";
import {
    Alert, Button, Checkbox, Dialog, DialogContent, Input, Label, RadioGroup, RadioOption, Textarea,
} from "@/components/ui";
import { cn } from "@/lib/utils";
import { checkPincodeService } from "../api/pincodeChecking";
import { useAddressesByPincode } from "../hooks/address/useGetAddressByPincode";
import { useAddressByLocation } from "../hooks/address/useNewAddress";
import { useGeoLocation } from "../../../components/location/useGeoLocation";

const EMPTY = {
    name: "", phone: "", pincode: "", locality: "", addressLine: "", city: "", state: "", country: "India",
    landmark: "", alternatePhone: "", companyName: "", gstNumber: "", isDefault: false, addressType: "home",
};
const IDLE = { status: "idle", pincode: "", message: "" };

function useIsPhone() {
    const query = "(max-width: 640px)";
    const [isPhone, setIsPhone] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
    useEffect(() => {
        const mq = window.matchMedia(query);
        const update = () => setIsPhone(mq.matches);
        mq.addEventListener("change", update);
        return () => mq.removeEventListener("change", update);
    }, []);
    return isPhone;
}

function fromAddress(address, defaults) {
    if (!address) return { ...EMPTY, ...defaults };
    return {
        ...EMPTY,
        ...Object.fromEntries(Object.entries(address).map(([k, v]) => [k, v ?? EMPTY[k] ?? v])),
        addressType: address.addressType || (address.companyName ? "work" : "home"),
        isDefault: !!address.isDefault,
    };
}

const Section = ({ title, children, className }) => (
    <fieldset className={cn("m-0 grid gap-4 border-0 p-0", className)}>
        <legend className="mb-3 text-[0.6875rem] font-semibold tracking-[0.16em] text-black uppercase">{title}</legend>
        {children}
    </fieldset>
);

const Field = ({ id, label, required, children, className }) => (
    <div className={cn("grid gap-1.5", className)}>
        <Label htmlFor={id} required={required}>{label}</Label>
        {children}
    </div>
);


export default function AddressFormDrawer({ open, onOpenChange, address = null, defaults, onSubmit }) {
    const isPhone = useIsPhone();
    const [form, setForm] = useState(() => fromAddress(address, defaults));
    const [check, setCheck] = useState(IDLE);
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const checkSeq = useRef(0);
    const editing = Boolean(address?.id);

    // Fresh form every time the drawer opens.
    useEffect(() => {
        if (!open) return;
        setForm(fromAddress(address, defaults));
        setCheck(IDLE);
        setError(null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, address?.id]);

    const validPin = /^\d{6}$/.test(form.pincode);
    const confirmed = check.status === "available" && check.pincode === form.pincode;

    // Check delivery as soon as six digits are in (no extra button press).
    useEffect(() => {
        if (!open || !validPin) return;
        const pin = form.pincode;
        const seq = ++checkSeq.current;
        setCheck({ status: "checking", pincode: pin, message: "" });
        checkPincodeService(pin)
            .then((res) => {
                if (seq !== checkSeq.current) return;
                const ok = res?.status === true;
                setCheck({
                    status: ok ? "available" : "unavailable",
                    pincode: pin,
                    message: res?.message || (ok ? "We deliver to this PIN code" : "Sorry, we don't deliver to this PIN code yet"),
                });
            })
            .catch((err) => {
                if (seq !== checkSeq.current) return;
                setCheck({ status: "error", pincode: pin, message: err?.message || "Couldn't check this PIN code" });
            });
    }, [open, validPin, form.pincode]);

    // India Post lookup: suggest the areas for this PIN code.
    const { data: postal } = useAddressesByPincode(open && validPin ? form.pincode : null);
    const offices = useMemo(() => postal?.[0]?.PostOffice || [], [postal]);
    useEffect(() => {
        const first = offices[0];
        if (!first) return;
        setForm((p) => ({ ...p, city: p.city || first.District || "", state: p.state || first.State || "" }));
    }, [offices]);

    // "Use my location"
    const { coords, getLocation, error: geoError } = useGeoLocation();
    const [locating, setLocating] = useState(false);
    const { refetch: lookupLocation } = useAddressByLocation(coords, { enabled: false });
    useEffect(() => {
        if (!locating || !coords?.latitude) return;
        lookupLocation().then(({ data }) => {
            setLocating(false);
            if (!data) return;
            setForm((p) => ({
                ...p,
                addressLine: data.addressLine || p.addressLine,
                locality: data.locality || p.locality,
                landmark: data.landmark || p.landmark,
                city: data.city || p.city,
                state: data.state || p.state,
                pincode: String(data.pincode || p.pincode).replace(/\D/g, "").slice(0, 6),
                latitude: coords.latitude,
                longitude: coords.longitude,
            }));
        });
    }, [locating, coords, lookupLocation]);
    useEffect(() => {
        if (geoError) setLocating(false);
    }, [geoError]);

    const set = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));
    const digits = (key, max) => (e) => setForm((p) => ({ ...p, [key]: e.target.value.replace(/\D/g, "").slice(0, max) }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        const missing = ["name", "phone", "addressLine", "locality", "city", "state"].filter((k) => !String(form[k] || "").trim());
        if (missing.length) return setError("Please fill in all the required fields.");
        if (!/^\d{10}$/.test(form.phone)) return setError("Enter a 10-digit mobile number.");
        if (!confirmed) return setError("We need a deliverable PIN code before saving.");

        const payload = {
            ...form,
            companyName: form.addressType === "work" ? form.companyName : null,
            gstNumber: form.addressType === "work" ? form.gstNumber : null,
        };
        setSubmitting(true);
        try {
            await onSubmit?.(payload);
            onOpenChange(false);
        } catch (err) {
            setError(err?.message || "We couldn't save this address. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                side={isPhone ? "bottom" : "right"}
                title={editing ? "Edit address" : "Add new address"}
                description="Enter your PIN code first and we'll check delivery for you."
                className={cn(isPhone ? "h-[90dvh]" : "max-w-sm")}
                footer={
                    <>
                        <Button variant="outline" className="h-8 flex-1" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" form="address-form" className="h-8 flex-1" loading={submitting} disabled={!confirmed}>
                            {submitting ? "Saving" : editing ? "Update address" : "Save address"}
                        </Button>
                    </>
                }
            >
                {isPhone && <span aria-hidden="true" className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-black/15" />}

                <form id="address-form" noValidate onSubmit={handleSubmit} className="grid gap-2 pb-2">
                    {error && <Alert variant="error">{error}</Alert>}

                    <button
                        type="button"
                        onClick={() => { setLocating(true); getLocation(); }}
                        disabled={locating}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-primary/50 bg-primary-subtle/70 px-4 py-3 text-left text-black transition-colors hover:border-primary disabled:opacity-60"
                    >
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-primary shadow-sm">
                            <Crosshair className={cn("size-4", locating && "motion-safe:animate-ui-spin")} strokeWidth={1.75} aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                            <span className="block text-sm font-semibold">{locating ? "Finding your location" : "Use my current location"}</span>
                            <span className="block text-xs font-light">{geoError ? "Location is blocked. Please type the address." : "Fills in the address for you"}</span>
                        </span>
                    </button>

                    <Section>
                        <Field id="addr-pin" label="PIN code" required>
                            <Input
                                id="addr-pin"
                                required
                                inputMode="numeric"
                                autoComplete="postal-code"
                                value={form.pincode}
                                onChange={digits("pincode", 6)}
                                placeholder="6-digit PIN code"
                                startIcon={<MapPin className="text-primary" />}
                                endAdornment={
                                    check.status === "checking" ? (
                                        <span className="pr-3 text-xs font-light text-black">Checking</span>
                                    ) : confirmed ? (
                                        <CheckCircle2 className="mr-3 size-5 text-success" aria-label="Deliverable" />
                                    ) : null
                                }
                                invalid={check.status === "unavailable" || check.status === "error"}
                            />
                            {check.message && check.pincode === form.pincode && (
                                <p className={cn("m-0 text-xs font-medium", confirmed ? "text-success" : "text-destructive")}>{check.message}</p>
                            )}
                            {offices.length > 1 && (
                                <div className="mt-1 flex flex-wrap gap-1.5">
                                    {offices.slice(0, 8).map((po) => (
                                        <button
                                            key={po.Name}
                                            type="button"
                                            onClick={() => setForm((p) => ({ ...p, locality: po.Name, city: po.District || p.city, state: po.State || p.state }))}
                                            className={cn(
                                                "cursor-pointer rounded-full border px-3 py-1 text-xs transition-colors",
                                                form.locality === po.Name ? "border-primary bg-primary text-white" : "border-black/10 bg-white text-black hover:border-primary/50"
                                            )}
                                        >
                                            {po.Name}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </Field>
                        <Field id="addr-line" label="Flat, house no., building, street" required>
                            <Textarea id="addr-line"  required rows={1} className="h-20 min-h-0 resize-none" value={form.addressLine} onChange={set("addressLine")} placeholder="e.g. 12, Lakshmi Apartments, Gandhi Street" autoComplete="street-address" />
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field id="addr-locality" label="Locality / area" required>
                                <Input id="addr-locality" required value={form.locality} onChange={set("locality")} placeholder="e.g. Anna Nagar" />
                            </Field>
                            <Field id="addr-landmark" label="Landmark">
                                <Input id="addr-landmark" value={form.landmark} onChange={set("landmark")} placeholder="Optional" />
                            </Field>
                            <Field id="addr-city" label="City / district" required>
                                <Input id="addr-city" required value={form.city} onChange={set("city")} placeholder="e.g. Chennai" autoComplete="address-level2" />
                            </Field>
                            <Field id="addr-state" label="State" required>
                                <Input id="addr-state" required value={form.state} onChange={set("state")} placeholder="e.g. Tamil Nadu" autoComplete="address-level1" />
                            </Field>
                        </div>
                    </Section>

                    <Section>
                        <Field id="addr-name" label="Full name" required>
                            <Input id="addr-name" required value={form.name} onChange={set("name")} placeholder="Who should receive it?" startIcon={<UserRound className="text-primary" />} autoComplete="name" />
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field id="addr-phone" label="Mobile number" required>
                                <Input id="addr-phone" required inputMode="numeric" value={form.phone} onChange={digits("phone", 10)} placeholder="10-digit number" startIcon={<span className="text-sm font-medium text-black">+91</span>} autoComplete="tel-national" />
                            </Field>
                            <Field id="addr-alt" label="Alternate phone">
                                <Input id="addr-alt" inputMode="numeric" value={form.alternatePhone} onChange={digits("alternatePhone", 10)} placeholder="Optional" />
                            </Field>
                        </div>
                    </Section>

                    <Section title="Address type" className="gap-3">
                        <RadioGroup
                            value={form.addressType}
                            onValueChange={(v) => setForm((p) => ({ ...p, addressType: v, ...(v === "home" ? { companyName: "", gstNumber: "" } : {}) }))}
                            className="grid-cols-2 "
                        >
                            <RadioOption card value="home" label={<span className="inline-flex  items-center gap-2"><Home className="size-4 text-primary" aria-hidden="true" />Home</span>} />
                            <RadioOption card value="work" label={<span className="inline-flex  items-center gap-2"><Briefcase className="size-4 text-primary" aria-hidden="true" />Work</span>} />
                        </RadioGroup>
                        {/* {form.addressType === "work" && (
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field id="addr-company" label="Company name">
                                    <Input id="addr-company" value={form.companyName} onChange={set("companyName")} placeholder="Optional" />
                                </Field>
                                <Field id="addr-gst" label="GST number">
                                    <Input id="addr-gst" value={form.gstNumber} onChange={(e) => setForm((p) => ({ ...p, gstNumber: e.target.value.toUpperCase().slice(0, 15) }))} placeholder="15-character GSTIN" />
                                </Field>
                            </div>
                        )} */}
                    </Section>

                    <Checkbox
                        checked={form.isDefault}
                        onCheckedChange={(checked) => setForm((p) => ({ ...p, isDefault: !!checked }))}
                        label="Make this my default address"
                        description="We'll pick it first at checkout"
                    />
                </form>
            </DialogContent>
        </Dialog>
    );
}
