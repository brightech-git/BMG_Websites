import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, ChevronDown, CalendarDays, Gift, Headset, Landmark, ShieldCheck, Smartphone, Wallet, Zap } from "lucide-react";
import { FaApple, FaGooglePlay } from "react-icons/fa";
import { Accordion, PremiumIcon } from "@/components/ui";
import { cn } from "@/lib/utils";
import { useSchemeDetails } from "../hooks/schemeDetails/useSchemeHook";
import { getLanguage, setLanguage } from "../../../utils/language/language";
import { useCompanyDetails } from "../../../context/clientDetails/clientDetialContext";
import { faqData } from "../../faq/constants/faqData";
import { tmFaqData } from "../../faq/constants/tmFaqData";

const BASE_URL = "https://scheme.bmgjewellers.com";
const card = "rounded-card border border-black/[0.06] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]";

// Plan facts come from the scheme FAQ (faqData.js); keep the two in step.
const PLANS = [
  {
    name: "BMG Lumpsum",
    icon: Landmark,
    kind: "One-time investment",
    minimum: "From ₹10,000",
    bonus: "Up to 16% bonus",
    note: "Invest once and let it grow for 330 days.",
  },
  {
    name: "BMG Bright",
    icon: CalendarDays,
    kind: "Fixed monthly payment",
    minimum: "From ₹1,000, in multiples of ₹500",
    bonus: "One month's instalment as bonus",
    note: "Pay the same amount every month.",
    featured: true,
  },
  {
    name: "BMG Smart Pay",
    icon: Zap,
    kind: "Pay any time",
    minimum: "From ₹100 per payment",
    bonus: "Up to 10% bonus, the earlier you pay",
    note: "Pay whenever you like; earlier payments earn more.",
  },
];

const STEPS = [
  { icon: Smartphone, title: "Join in the app", text: "Pick a plan and enrol in a few taps." },
  { icon: Wallet, title: "Save for 330 days", text: "Pay as your plan allows and watch your bonus build." },
  { icon: Gift, title: "Redeem for jewellery", text: "Between day 331 and 345, choose silver jewellery or articles." },
];

const LANGUAGES = [
  ["en", "English"],
  ["tm", "தமிழ்"],
];

function Eyebrow({ children, className }) {
  return (
    <p className={cn("m-0 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-primary uppercase", className)}>
      <span aria-hidden="true" className="h-px w-6 bg-primary" />
      {children}
    </p>
  );
}

function SectionTitle({ eyebrow, title, id }) {
  return (
    <div className="text-center">
      <Eyebrow className="justify-center">{eyebrow}</Eyebrow>
      <h2 id={id} className="m-0 mt-2 text-xl font-semibold text-black sm:text-2xl">
        {title}
      </h2>
    </div>
  );
}

function StoreButton({ href, icon: StoreIcon, small, big }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-3 rounded-xl bg-white px-4 py-2.5 text-black no-underline shadow-[0_10px_24px_-14px_rgb(0_0_0/0.6)] transition-transform hover:-translate-y-0.5"
    >
      <StoreIcon className="size-5" aria-hidden="true" />
      <span className="leading-tight">
        <span className="block text-[0.625rem] font-normal tracking-wide uppercase">{small}</span>
        <span className="block text-sm font-semibold">{big}</span>
      </span>
    </a>
  );
}

function SchemePage() {
  const [lang] = useState(() => getLanguage());
  const [showAllFaqs, setShowAllFaqs] = useState(false);
  const { details } = useCompanyDetails();

  const { data, isLoading, isError } = useSchemeDetails({ language: lang });
  const { data: androidData } = useSchemeDetails({ keyvalue: "android" });
  const { data: iosData } = useSchemeDetails({ keyvalue: "ios" });
  const { data: bannerData } = useSchemeDetails({ keyvalue: "banner" });

  const schemeBanners = useMemo(() => (Array.isArray(data?.data) ? data.data : []), [data]);
  const heroBanner = Array.isArray(bannerData?.data) ? bannerData.data[0] : null;
  const androidQR = androidData?.data?.[0]?.QRBanner || androidData?.data?.[0]?.BigSchemeImage;
  const iosQR = iosData?.data?.[0]?.QRBanner || iosData?.data?.[0]?.BigSchemeImage;

  const faqItems = useMemo(
    () =>
      (lang === "en" ? faqData : tmFaqData).map((item, index) => ({
        value: `faq-${index}`,
        title: item.question.replace(/^\s*\d+\.\s*/, ""),
        content: <p className="m-0 whitespace-pre-line">{item.answer}</p>,
      })),
    [lang]
  );

  // The scheme API reads the language from storage, so a reload is needed to refetch in the new language.
  const changeLanguage = useCallback(
    (next) => {
      if (next === lang) return;
      setLanguage(next);
      window.location.reload();
    },
    [lang]
  );

  return (
    <div className="bg-primary-subtle/40 px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto flex max-w-6xl flex-col gap-14 sm:gap-20">
        {/* Hero */}
        <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-12">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Eyebrow>BMG savings scheme</Eyebrow>
              <div role="group" aria-label="Language" className="inline-flex rounded-full bg-black/[0.05] p-1">
                {LANGUAGES.map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={lang === value}
                    onClick={() => changeLanguage(value)}
                    className={cn(
                      "h-8 cursor-pointer rounded-full px-3.5 text-xs font-semibold transition-all duration-200",
                      lang === value ? "bg-white text-black shadow-[0_1px_3px_rgb(0_0_0/0.12)]" : "bg-transparent text-black/60 hover:text-black"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <h1 className="m-0 mt-4 text-2xl leading-tight font-semibold text-black sm:text-3xl">
              Save a little each month. <span className="text-primary">Take home more silver.</span>
            </h1>
            <p className="m-0 mt-4 max-w-xl text-sm leading-relaxed font-normal text-black sm:text-base">
              Three simple plans that add a bonus to what you save. After 330 days, redeem your savings and bonus for
              jewellery at BMG.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Bonus up to 16%", "330-day plans", "Pay in the BMG app"].map((label) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black shadow-[0_1px_2px_rgb(0_0_0/0.05)] ring-1 ring-black/[0.06]"
                >
                  <ShieldCheck className="size-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          {heroBanner ? (
            <img
              src={`${BASE_URL}${heroBanner.BigSchemeImage}`}
              alt={heroBanner.SchemeName || "BMG savings scheme"}
              className="aspect-[16/7] w-full rounded-card object-cover shadow-[0_30px_60px_-30px_rgb(0_0_0/0.55)]"
            />
          ) : (
            <div className="hidden aspect-[16/7] rounded-card bg-[linear-gradient(135deg,color-mix(in_srgb,var(--color-primary)_25%,white),var(--color-primary-subtle))] lg:block" aria-hidden="true" />
          )}
        </section>

        {/* Plans */}
        <section aria-labelledby="scheme-plans">
          <SectionTitle eyebrow="Choose your plan" title="Three ways to save" id="scheme-plans" />
          <ul className="m-0 mt-8 grid list-none gap-4 p-0 md:grid-cols-3">
            {PLANS.map(({ name, icon, kind, minimum, bonus, note, featured }) => (
              <li
                key={name}
                className={cn(
                  card,
                  "relative flex flex-col overflow-hidden p-6 transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_color-mix(in_srgb,var(--color-primary)_60%,transparent)]",
                  featured && "border-[color-mix(in_srgb,var(--color-primary)_40%,transparent)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-primary)_10%,transparent)]"
                )}
              >
                {featured && <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-[color-mix(in_srgb,var(--color-primary)_55%,white)] to-primary" />}
                <PremiumIcon icon={icon} tone={featured ? "brand" : "silver"} size="lg" />
                <h3 className="m-0 mt-4 text-base font-semibold text-black">{name}</h3>
                <p className="m-0 text-xs font-normal text-black">{kind}</p>
                <p className="m-0 mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
                  <Gift className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                  {bonus}
                </p>
                <dl className="m-0 mt-4 grid gap-2 border-t border-dashed border-black/10 pt-4 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="font-normal text-black">Minimum</dt>
                    <dd className="m-0 text-right font-semibold text-black">{minimum}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="font-normal text-black">Tenure</dt>
                    <dd className="m-0 font-semibold text-black">330 days</dd>
                  </div>
                </dl>
                <p className="m-0 mt-4 text-xs font-normal text-black">{note}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* How it works */}
        <section aria-labelledby="scheme-steps">
          <SectionTitle eyebrow="How it works" title="From first payment to new jewellery" id="scheme-steps" />
          <ol className="m-0 mt-8 grid list-none gap-4 p-0 md:grid-cols-3">
            {STEPS.map(({ icon, title, text }, index) => (
              <li key={title} className={cn(card, "relative flex items-start gap-4 p-5")}>
                <PremiumIcon icon={icon} size="md" />
                <div>
                  <p className="m-0 text-xs font-semibold text-primary">Step {index + 1}</p>
                  <h3 className="m-0 mt-0.5 text-sm font-semibold text-black">{title}</h3>
                  <p className="m-0 mt-1 text-sm font-normal text-black">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Current offers from the scheme API */}
        {(isLoading || isError || schemeBanners.length > 0) && (
          <section aria-labelledby="scheme-offers">
            <SectionTitle eyebrow="Live now" title="Current scheme offers" id="scheme-offers" />
            <div className="mt-8 grid gap-4 lg:grid-cols-2">
              {isLoading &&
                Array.from({ length: 2 }, (_, i) => (
                  <div key={i} className="aspect-[16/6] rounded-card bg-primary-subtle motion-safe:animate-pulse" aria-hidden="true" />
                ))}
              {isError && <p className={cn(card, "m-0 p-5 text-center text-sm font-normal text-black lg:col-span-2")}>We couldn&apos;t load the latest offers. Please try again later.</p>}
              {schemeBanners.map((scheme, index) => (
                <picture key={scheme.Id ?? index} className="block overflow-hidden rounded-card shadow-[0_18px_40px_-26px_rgb(0_0_0/0.5)]">
                  <source media="(min-width: 640px)" srcSet={`${BASE_URL}${scheme.BigSchemeImage}`} />
                  <img
                    src={`${BASE_URL}${scheme.SchemeImage || scheme.BigSchemeImage}`}
                    alt={scheme.SchemeName || "Scheme offer"}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-500 hover:scale-[1.02] sm:aspect-[16/6]"
                  />
                </picture>
              ))}
            </div>
          </section>
        )}

        {/* App download */}
        <section className="relative overflow-hidden rounded-card bg-[linear-gradient(135deg,#111_0%,#1d1d1d_55%,color-mix(in_srgb,var(--color-primary)_55%,#111)_130%)] px-6 py-10 sm:px-10">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-10 size-80 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-primary)_35%,transparent),transparent_70%)]"
          />
          <div className="relative grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <p className="m-0 text-xs font-semibold tracking-[0.18em] text-white uppercase">BMG Jewellers app</p>
              <h2 className="m-0 mt-3 text-xl font-semibold text-white sm:text-2xl">Join and pay for your scheme in the app</h2>
              <p className="m-0 mt-2 max-w-lg text-sm font-normal text-white">
                Track your plans, see live rates and pay securely, all in one place.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <StoreButton href={details?.ANDROIDLINK} icon={FaGooglePlay} small="Get it on" big="Google Play" />
                <StoreButton href={details?.APPSTORELINK} icon={FaApple} small="Download on the" big="App Store" />
              </div>
            </div>
            {(androidQR || iosQR) && (
              <div className="flex gap-3">
                {[
                  [androidQR, "Android"],
                  [iosQR, "iPhone"],
                ]
                  .filter(([src]) => src)
                  .map(([src, label]) => (
                    <figure key={label} className="m-0 rounded-2xl bg-white p-3 text-center">
                      <img src={`${BASE_URL}${src}`} alt={`QR code to download the app for ${label}`} loading="lazy" className="size-28 object-contain" />
                      <figcaption className="mt-1.5 text-xs font-semibold text-black">Scan for {label}</figcaption>
                    </figure>
                  ))}
              </div>
            )}
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="scheme-faq" className="mx-auto w-full max-w-4xl">
          <SectionTitle eyebrow="Good to know" title="Scheme questions, answered" id="scheme-faq" />
          <Accordion className={cn(card, "mt-8 divide-black/[0.06] border px-5")} items={showAllFaqs ? faqItems : faqItems.slice(0, 6)} />
          {faqItems.length > 6 && (
            <button
              type="button"
              aria-expanded={showAllFaqs}
              onClick={() => setShowAllFaqs((open) => !open)}
              className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-control border border-dashed border-black/15 bg-white py-2.5 text-xs font-semibold text-black transition-colors hover:border-primary hover:bg-primary-subtle/50"
            >
              {showAllFaqs ? "Show fewer questions" : `Show all ${faqItems.length} questions`}
              <ChevronDown className={cn("size-3.5 transition-transform duration-200", showAllFaqs && "rotate-180")} strokeWidth={2} aria-hidden="true" />
            </button>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
            <Link to="/scheme-support" className="inline-flex items-center gap-1.5 font-semibold text-primary no-underline hover:underline">
              <Headset className="size-4" strokeWidth={1.75} aria-hidden="true" />
              Scheme support
            </Link>
            <Link to="/scheme-privacy" className="inline-flex items-center gap-1.5 font-semibold text-primary no-underline hover:underline">
              <CalendarCheck className="size-4" strokeWidth={1.75} aria-hidden="true" />
              Scheme privacy policy
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default SchemePage;
