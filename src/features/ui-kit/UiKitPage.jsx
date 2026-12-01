import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Heart, Search, ShoppingBag, Trash2 } from "lucide-react";
import {
  Accordion,
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Combobox,
  DatePicker,
  Dialog,
  DialogContent,
  DialogTrigger,
  EmptyState,
  Input,
  InputOTP,
  NativeSelect,
  PasswordInput,
  QuantityStepper,
  RadioGroup,
  RadioOption,
  Select,
  Skeleton,
  Spinner,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from "@/components/ui";
import {
  CheckboxField,
  ComboboxField,
  DateField,
  Field,
  NumberField,
  OtpField,
  RadioField,
  SelectField,
  SwitchField,
  TextField,
  TextareaField,
  rules,
} from "@/components/form";

const STATES = [
  "Andhra Pradesh", "Bihar", "Delhi", "Goa", "Gujarat", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Tamil Nadu", "Telangana",
  "Uttar Pradesh", "West Bengal",
].map((s) => ({ value: s, label: s }));

const RETURN_REASONS = [
  { value: "damaged", label: "Item arrived damaged" },
  { value: "size", label: "Size does not fit" },
  { value: "different", label: "Different from the picture" },
  { value: "other", label: "Other reason" },
];

const addressSchema = z.object({
  name: rules.name,
  phone: rules.phone,
  pincode: rules.pincode,
  state: rules.required("State"),
  city: rules.required("City"),
  addressType: rules.required("Address type"),
  address: z.string().trim().min(10, "Add house number, street and area"),
  deliveryDate: z.string().optional(),
  gst: rules.gst,
  isDefault: z.boolean().optional(),
  notify: z.boolean().optional(),
  terms: z.literal(true, { message: "Please accept the terms" }),
  otp: rules.otp,
});

function Section({ title, description, children }) {
  return (
    <section className="grid gap-5 border-b border-border py-10 last:border-0">
      <div className="grid gap-1">
        <h2 className="m-0 font-sans text-xl font-semibold text-black">{title}</h2>
        {description && <p className="text-sm font-light text-black">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Row({ children }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}

function Swatch({ name, value, className }) {
  return (
    <div className="grid gap-2 text-xs">
      <div className={`h-14 w-24 rounded-control border border-border ${className}`} />
      <span className="font-medium text-black">{name}</span>
      <span className="font-light text-black">{value}</span>
    </div>
  );
}

function AddressFormDemo() {
  const [submitted, setSubmitted] = React.useState(null);
  const { control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(addressSchema),
    mode: "onTouched",
    defaultValues: {
      name: "", phone: "", pincode: "", state: "", city: "", addressType: "", address: "",
      deliveryDate: "", gst: "", isDefault: false, notify: true, terms: false, otp: "",
    },
  });

  return (
    <form noValidate onSubmit={handleSubmit((v) => setSubmitted(v))} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField control={control} name="name" label="Full name" required transform="capitalize" placeholder="As on your ID" autoComplete="name" />
        <NumberField control={control} name="phone" label="Mobile number" required preset="phone" />
        <NumberField control={control} name="pincode" label="Pincode" required preset="pincode" description="We'll check delivery for this pincode" />
        <ComboboxField control={control} name="state" label="State" required options={STATES} placeholder="Search state" />
        <TextField control={control} name="city" label="City" required transform="capitalize" placeholder="City or town" />
        <SelectField
          control={control}
          name="addressType"
          label="Address type"
          required
          placeholder="Choose type"
          options={[{ value: "home", label: "Home" }, { value: "work", label: "Work" }, { value: "other", label: "Other" }]}
        />
      </div>
      <TextareaField control={control} name="address" label="Address" required rows={3} maxLength={200} placeholder="House no., building, street, area" />
      <div className="grid gap-5 sm:grid-cols-2">
        <DateField control={control} name="deliveryDate" label="Preferred delivery date" minDate={new Date()} />
        <TextField control={control} name="gst" label="GSTIN (optional)" transform="uppercase" maxLength={15} placeholder="22AAAAA0000A1Z5" />
      </div>
      <OtpField control={control} name="otp" label="Verification code" required description="Sent to your mobile number" />
      <div className="grid gap-4">
        <SwitchField control={control} name="isDefault" label="Make this my default address" description="Used first at checkout" />
        <CheckboxField control={control} name="notify" label="Send me order updates on WhatsApp" />
        <CheckboxField control={control} name="terms" label="I agree to the terms and delivery policy" />
      </div>
      <Row>
        <Button type="submit" loading={formState.isSubmitting}>Save address</Button>
        <Button variant="secondary" onClick={() => { reset(); setSubmitted(null); }}>Reset</Button>
      </Row>
      {submitted && (
        <Alert variant="success" title="Form is valid">
          <pre className="m-0 overflow-x-auto text-xs whitespace-pre-wrap">{JSON.stringify(submitted, null, 2)}</pre>
        </Alert>
      )}
    </form>
  );
}

export default function UiKitPage() {
  const [qty, setQty] = React.useState(1);
  const [reason, setReason] = React.useState(null);
  const [state, setState] = React.useState("");
  const [sort, setSort] = React.useState("new");
  const [payment, setPayment] = React.useState("upi");
  const [date, setDate] = React.useState("");
  const [otp, setOtp] = React.useState("");
  const [checked, setChecked] = React.useState(true);
  const [on, setOn] = React.useState(true);
  const [loading, setLoading] = React.useState(false);

  return (
    <main className="mx-auto max-w-5xl bg-white px-4 py-10 font-sans text-black sm:px-6">
      <header className="grid gap-2 pb-4">
        <Badge variant="soft" className="w-fit">Internal</Badge>
        <h1 className="m-0 font-sans text-3xl font-bold text-black">BMG UI kit</h1>
        <p className="max-w-2xl text-sm font-light text-black">
          Every shared component of the user site in one place. Poppins only, brand #F16136, text in black and white.
          Import from <code className="rounded bg-muted px-1">@/components/ui</code> and <code className="rounded bg-muted px-1">@/components/form</code>.
        </p>
      </header>

      <Section title="Colours" description="Use the token classes, never raw hex values.">
        <Row>
          <Swatch name="primary" value="#F16136" className="bg-primary" />
          <Swatch name="primary-hover" value="#F16136" className="bg-primary-hover" />
          <Swatch name="primary-soft" value="#f5e8df" className="bg-primary-soft" />
          <Swatch name="primary-subtle" value="#fbf5f1" className="bg-primary-subtle" />
          <Swatch name="foreground" value="#000000" className="bg-black" />
          <Swatch name="background" value="#ffffff" className="bg-white" />
          <Swatch name="border" value="#e5e5e5" className="bg-border" />
          <Swatch name="destructive" value="#dc2626 (errors only)" className="bg-destructive" />
          <Swatch name="success" value="#16a34a (success only)" className="bg-success" />
        </Row>
      </Section>

      <Section title="Typography" description="Poppins in six weights.">
        <div className="grid gap-2 text-2xl text-black">
          <p className="font-thin">Thin 100: Handcrafted gold jewellery</p>
          <p className="font-light">Light 300: Handcrafted gold jewellery</p>
          <p className="font-normal">Regular 400: Handcrafted gold jewellery</p>
          <p className="font-medium">Medium 500: Handcrafted gold jewellery</p>
          <p className="font-semibold">Semibold 600: Handcrafted gold jewellery</p>
          <p className="font-bold">Bold 700: Handcrafted gold jewellery</p>
        </div>
      </Section>

      <Section title="Buttons">
        <Row>
          <Button><ShoppingBag /> Add to cart</Button>
          <Button variant="dark">Buy now</Button>
          <Button variant="outline"><Heart /> Wishlist</Button>
          <Button variant="secondary">Cancel</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive"><Trash2 /> Remove</Button>
          <Button variant="link">View details</Button>
        </Row>
        <Row>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" variant="outline" aria-label="Wishlist"><Heart /></Button>
          <Button loading={loading} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1500); }}>
            {loading ? "Placing order" : "Click for loading state"}
          </Button>
          <Button disabled>Disabled</Button>
        </Row>
        <div className="flex flex-wrap items-center gap-3 rounded-card bg-[linear-gradient(120deg,color-mix(in_srgb,var(--color-primary)_80%,black),var(--color-primary),color-mix(in_srgb,var(--color-primary)_55%,white))] p-6">
          <Button variant="glass"><ShoppingBag /> Glass on colour</Button>
          <Button variant="glass" size="icon" aria-label="Wishlist"><Heart /></Button>
          <Button glass={false} variant="dark">Glass off</Button>
        </div>
      </Section>

      <Section title="Text inputs" description="Plain controls for use outside react-hook-form.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" required>{(p) => <Input {...p} placeholder="Your name" />}</Field>
          <Field label="Search">{(p) => <Input {...p} startIcon={<Search />} placeholder="Search rings, chains, bangles" />}</Field>
          <Field label="Password" description="At least 8 characters">{(p) => <PasswordInput {...p} placeholder="Password" />}</Field>
          <Field label="Email" error="Enter a valid email address">{(p) => <Input {...p} defaultValue="name@" />}</Field>
          <Field label="Disabled">{(p) => <Input {...p} disabled value="Not editable" readOnly />}</Field>
          <Field label="Message">{(p) => <Textarea {...p} rows={3} placeholder="How can we help?" />}</Field>
        </div>
      </Section>

      <Section title="Choosing from a list">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Select">{(p) => <Select {...p} options={RETURN_REASONS} value={reason} onValueChange={setReason} placeholder="Return reason" />}</Field>
          <Field label="Combobox (searchable)">{(p) => <Combobox {...p} options={STATES} value={state} onValueChange={setState} placeholder="Search state" />}</Field>
          <Field label="Native select">
            {(p) => (
              <NativeSelect {...p} value={sort} onChange={(e) => setSort(e.target.value)} options={[
                { value: "new", label: "Newest first" },
                { value: "low", label: "Price: low to high" },
                { value: "high", label: "Price: high to low" },
              ]} />
            )}
          </Field>
          <Field label="Date">{(p) => <DatePicker {...p} value={date} onChange={setDate} minDate={new Date()} />}</Field>
          <Field label="Quantity"><QuantityStepper value={qty} max={5} onChange={setQty} /></Field>
          <Field label="OTP"><InputOTP value={otp} onChange={setOtp} /></Field>
        </div>
      </Section>

      <Section title="Checkbox, radio and switch">
        <div className="grid gap-8 sm:grid-cols-2">
          <div className="grid gap-4">
            <Checkbox checked={checked} onCheckedChange={setChecked} label="Gift wrap this order" description="Adds a handwritten note" />
            <Checkbox label="Disabled option" disabled />
            <label className="flex items-center gap-3 text-sm text-black">
              <Switch checked={on} onCheckedChange={setOn} /> Order notifications
            </label>
          </div>
          <RadioGroup value={payment} onValueChange={setPayment}>
            <RadioOption card value="upi" label="UPI" description="Google Pay, PhonePe, Paytm" />
            <RadioOption card value="card" label="Credit or debit card" description="Visa, Mastercard, RuPay" />
            <RadioOption card value="cod" label="Cash on delivery" description="Not available above ₹50,000" disabled />
          </RadioGroup>
        </div>
      </Section>

      <Section title="Full form" description="react-hook-form + zod. Submit empty to see every error message.">
        <Card>
          <CardContent className="py-6">
            <AddressFormDemo />
          </CardContent>
        </Card>
      </Section>

      <Section title="Feedback">
        <div className="grid gap-3">
          <Alert variant="info" title="Delivery in 3 to 5 days">Free shipping on orders above ₹5,000.</Alert>
          <Alert variant="success" title="Payment received">Your order BMG-10234 is confirmed.</Alert>
          <Alert variant="error" title="Pincode not serviceable">We don't deliver to 999999 yet.</Alert>
        </div>
        <Row>
          <Badge variant="primary">New</Badge>
          <Badge variant="soft">22K gold</Badge>
          <Badge variant="dark">Bestseller</Badge>
          <Badge variant="outline">BIS hallmarked</Badge>
          <Badge variant="success">Delivered</Badge>
          <Badge variant="destructive">Cancelled</Badge>
          <Spinner />
        </Row>
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="grid gap-2">
              <Skeleton className="aspect-square w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
        <Card>
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Browse our latest collections and add something you love."
            action={<Button>Start shopping</Button>}
          />
        </Card>
      </Section>

      <Section title="Dialogs and sheets">
        <Row>
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>Open dialog</DialogTrigger>
            <DialogContent
              title="Remove from cart?"
              description="You can add it back from your wishlist."
              footer={<><Button variant="secondary">Keep</Button><Button variant="destructive">Remove</Button></>}
            >
              <p className="text-sm text-black">Gold Lakshmi pendant, 22K, 4.2 g</p>
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>Open side sheet</DialogTrigger>
            <DialogContent side="right" title="Filters" footer={<Button block>Show results</Button>}>
              <div className="grid gap-4">
                <Checkbox label="Gold" />
                <Checkbox label="Silver" />
                <Checkbox label="Diamond" />
              </div>
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>Open bottom sheet</DialogTrigger>
            <DialogContent side="bottom" title="Sort by">
              <RadioGroup defaultValue="new">
                <RadioOption value="new" label="Newest first" />
                <RadioOption value="low" label="Price: low to high" />
                <RadioOption value="high" label="Price: high to low" />
              </RadioGroup>
            </DialogContent>
          </Dialog>
        </Row>
      </Section>

      <Section title="Tabs and accordion">
        <Card>
          <CardHeader title="Gold Lakshmi pendant" description="Product information" />
          <CardContent>
            <Tabs defaultValue="details">
              <TabsList>
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="price">Price breakup</TabsTrigger>
                <TabsTrigger value="shipping">Shipping</TabsTrigger>
              </TabsList>
              <TabsContent value="details">22K yellow gold, 4.2 g, BIS hallmarked.</TabsContent>
              <TabsContent value="price">Gold value, making charges and GST, shown line by line.</TabsContent>
              <TabsContent value="shipping">Insured delivery in 3 to 5 working days.</TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        <Accordion
          items={[
            { value: "return", title: "What is the return policy?", content: "Returns are accepted within 7 days of delivery for unused items with tags." },
            { value: "hallmark", title: "Is the jewellery hallmarked?", content: "Yes, every gold piece carries a BIS hallmark and HUID." },
            { value: "exchange", title: "Can I exchange old gold?", content: "Visit any of our stores for an old gold valuation." },
          ]}
        />
      </Section>
    </main>
  );
}
