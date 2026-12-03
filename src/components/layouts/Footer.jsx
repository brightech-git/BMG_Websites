import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, BadgeCheck, Coins, LockKeyhole, Mail, MapPin, Phone, Play, Truck } from "lucide-react";
import { PremiumIcon } from "@/components/ui";
import { cn } from "@/lib/utils";
// import Backtotop from "./Backtotop";
import logo from "../../assets/icons/logo.png";
import btsLogo from "../../assets/icons/btsLogo.jpg";
import { useFooterContent } from "../../hook/footer/useFooterContent";
import { useCompanyDetails } from "../../context/clientDetails/clientDetialContext";

const buildLink = (link) => {
  if (!link) return "/";
  return link.startsWith("/") ? link : `/${link}`;
};

// Shown when the company details API has no value.
const FALLBACK_CONTACT = {
  phone: "7094670946",
  address: ["160, West Masi Street", "Madurai 625018"],
};

const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=BMG+Jewellers+160+West+Masi+Street+Madurai";

const TRUST = [
  { icon: BadgeCheck, title: "92.5 BIS hallmarked", text: "Certified sterling silver" },
  { icon: Truck, title: "Insured delivery", text: "Sealed, tracked, across India" },
  { icon: Coins, title: "Live-rate pricing", text: "Today's silver rate, shown openly" },
  { icon: LockKeyhole, title: "Secure payments", text: "UPI, cards and net banking" },
];

const QUICK_LINKS = [
  { name: "About us", href: "/about" },
  { name: "Why choose us", href: "/why-choose-us" },
  { name: "FAQ", href: "/faq" },
  { name: "Scheme", href: "/scheme" },
  { name: "Contact", href: "/contactstore" },
];

const POLICY_LINKS = [
  { name: "Privacy policy", href: "/privacypolicy" },
  { name: "Terms & conditions", href: "/terms-conditions" },
  { name: "Cancellation policy", href: "/cancellation-return-policy" },
  { name: "Shipping policy", href: "/refund-policy" },
  { name: "Delivery & charges", href: "/delivery&shipping" },
  { name: "Risk & compliance", href: "/risk-compliance-policy" },
];

const linkClass =
  "group inline-flex items-center gap-1 text-sm font-normal text-black no-underline transition-colors hover:text-primary";

function FooterHeading({ children }) {
  return <h2 className="m-0 mb-4 text-xs font-semibold tracking-[0.16em] text-black uppercase">{children}</h2>;
}

function LinkColumn({ title, links }) {
  return (
    <nav aria-label={title}>
      <FooterHeading>{title}</FooterHeading>
      <ul className="m-0 grid list-none gap-2.5 p-0">
        {links.map(({ name, href }) => (
          <li key={href}>
            <Link to={href} className={linkClass}>
              <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 group-hover:bg-[length:100%_1px]">
                {name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ContactRow({ icon: RowIcon, label, children }) {
  return (
    <li className="flex items-start gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-primary shadow-[0_1px_3px_rgb(0_0_0/0.08)] ring-1 ring-black/[0.06]">
        <RowIcon className="size-4" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="m-0 text-xs font-normal text-black/60">{label}</p>
        <div className="text-sm font-semibold break-words text-black">{children}</div>
      </div>
    </li>
  );
}

const Footer = () => {
  const { data: footerContent } = useFooterContent();
  const { details } = useCompanyDetails();

  const companyName = "BMG Jewellers Pvt Ltd";
  const logoSrc = details?.LOGO ? `https://app.bmgjewellers.com${details.LOGO}` : logo;
  const phone = details?.PHONE || details?.phone || FALLBACK_CONTACT.phone;
  const email = details?.EMAIL || details?.email || "";
  const apiAddress = [details?.ADDRESS1, details?.ADDRESS2, details?.AREACODE].filter(Boolean);
  const address = apiAddress.length > 0 ? apiAddress : FALLBACK_CONTACT.address;

  const socialMedia = [
    { name: "Facebook", icon: "fab fa-facebook-f", url: details?.FACEBOOKLINK || "https://www.facebook.com/bmgjewellersmadurai" },
    { name: "Instagram", icon: "fab fa-instagram", url: details?.INSTALINK || "https://www.instagram.com/bmgjewellers_madurai" },
    { name: "X (Twitter)", icon: "fab fa-x-twitter", url: details?.TWITTERLINK || "https://x.com/BMGjewellers24" },
    { name: "YouTube", icon: "fab fa-youtube", url: details?.YOUTUBELINK || "https://youtube.com/@bmgjewellersmadurai" },
  ];

  const categories = footerContent || [];

  return (
    <>
      {/* <Backtotop /> */}
      <footer id="site-footer" className="relative overflow-hidden border-t border-black/[0.06] bg-[linear-gradient(180deg,white,var(--color-primary-subtle))]">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent" />

        {/* Trust strip */}
        <div className="border-b border-black/[0.06]">
          <ul className="mx-auto m-0 grid max-w-7xl list-none grid-cols-2 gap-x-4 gap-y-5 px-4 py-6 sm:px-6 lg:grid-cols-4">
            {TRUST.map(({ icon, title, text }) => (
              <li key={title} className="flex items-center gap-3">
                <PremiumIcon icon={icon} tone="silver" size="md" />
                <div className="min-w-0">
                  <p className="m-0 text-sm font-semibold text-black">{title}</p>
                  <p className="m-0 text-xs font-normal text-black">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Main */}
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.35fr_1fr_1fr_1.35fr] lg:gap-8">
          <div className="col-span-2 lg:col-span-1">
            <Link to="/" className="inline-block" aria-label={`${companyName} home`}>
              <img src={logoSrc} alt={companyName} className="h-14 w-auto object-contain" />
            </Link>
            <p className="m-0 mt-4 max-w-xs text-sm leading-relaxed font-normal text-black">
              Madurai&apos;s home of 92.5 hallmarked silver jewellery, made with care and priced honestly.
            </p>

            <ul className="m-0 mt-5 flex list-none gap-2 p-0">
              {socialMedia.map(({ name, icon, url }) => (
                <li key={name}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`BMG Jewellers on ${name}`}
                    className="grid size-10 place-items-center rounded-full bg-white text-black no-underline shadow-[0_1px_3px_rgb(0_0_0/0.08)] ring-1 ring-black/[0.06] transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary hover:text-white hover:ring-primary"
                  >
                    <i className={cn(icon, "text-sm")} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>

            <a
              href="https://play.google.com/store/apps/details?id=com.jk_08.newapp&pcampaignid=web_share"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-3 rounded-xl bg-black px-4 py-2.5 text-white no-underline shadow-[0_10px_24px_-14px_rgb(0_0_0/0.6)] transition-transform hover:-translate-y-0.5"
            >
              <Play className="size-5 fill-white" strokeWidth={1.5} aria-hidden="true" />
              <span className="leading-tight">
                <span className="block text-[0.625rem] font-normal tracking-wide text-white uppercase">Get the app on</span>
                <span className="block text-sm font-semibold text-white">Google Play</span>
              </span>
            </a>
          </div>

          <LinkColumn title="Quick links" links={QUICK_LINKS} />
          <LinkColumn title="Policies" links={POLICY_LINKS} />

          <div className="col-span-2 lg:col-span-1">
            <FooterHeading>Get in touch</FooterHeading>
            <ul className="m-0 grid list-none gap-4 p-0">
              <ContactRow icon={Phone} label="Call or WhatsApp">
                <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="text-black no-underline hover:text-primary">
                  {phone}
                </a>
              </ContactRow>
              {email && (
                <ContactRow icon={Mail} label="Email">
                  <a href={`mailto:${email}`} className="text-black no-underline hover:text-primary">
                    {email}
                  </a>
                </ContactRow>
              )}
              <ContactRow icon={MapPin} label="Visit our showroom">
                <address className="not-italic">
                  {address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary no-underline hover:underline"
                >
                  Get directions
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              </ContactRow>
            </ul>
          </div>
        </div>

        {/* Shop by category (from the CMS) */}
        {categories.length > 0 && (
          <nav aria-label="Shop by category" className="border-t border-black/[0.06]">
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
              <FooterHeading>Shop by category</FooterHeading>
              <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
                {categories.map((item) => (
                  <div key={item.id}>
                    <NavLink to={buildLink(item.link)} className="text-sm font-semibold text-black no-underline hover:text-primary">
                      {item.label}
                    </NavLink>
                    {item.subLayers?.length > 0 && (
                      <p className="m-0 mt-1.5 text-xs leading-relaxed font-normal text-black">
                        {item.subLayers.map((child, index) => (
                          <span key={child.id}>
                            {index > 0 && <span aria-hidden="true" className="px-1.5 text-black/30">·</span>}
                            <NavLink to={buildLink(child.link)} className="text-black no-underline hover:text-primary">
                              {child.label}
                            </NavLink>
                          </span>
                        ))}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </nav>
        )}

        {/* Bottom bar */}
        <div className="border-t border-black/[0.06] bg-white/60">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs font-normal text-black sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="m-0">
              © {new Date().getFullYear()}{" "}
              <Link to="/" className="font-semibold text-black no-underline hover:text-primary">
                {companyName}
              </Link>
              . All rights reserved.
            </p>
            <p className="m-0 flex items-center gap-2">
              Crafted by
              <img src={btsLogo} alt="" className="h-4 w-auto rounded-sm" />
              <a
                href="https://www.brightechsoftware.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-black no-underline hover:text-primary"
              >
                Brightech Software Services Pvt Ltd
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
