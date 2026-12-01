import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, FileText, Phone, RotateCcw, Scale, ShieldCheck, Truck, Clock3 } from 'lucide-react';
import { Accordion, PremiumIcon } from '@/components/ui';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const card = 'rounded-card border border-black/[0.06] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const POLICY_LINKS = [
  { to: '/privacypolicy', label: 'Privacy policy', icon: ShieldCheck },
  { to: '/terms-conditions', label: 'Terms & conditions', icon: FileText },
  { to: '/cancellation-return-policy', label: 'Cancellation & returns', icon: RotateCcw },
  { to: '/refund-policy', label: 'Shipping policy', icon: Truck },
  { to: '/delivery&shipping', label: 'Delivery times & charges', icon: Clock3 },
  { to: '/risk-compliance-policy', label: 'Risk & compliance', icon: Scale },
];

/** Bulleted list used inside policy sections. Strings or nodes. */
export function PolicyList({ items }) {
  return (
    <ul className="m-0 grid list-none gap-2 p-0">
      {items.map((item, index) => (
        <li key={index} className="flex items-start gap-2.5">
          <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Short highlighted note under a section. */
export function PolicyNote({ children }) {
  return (
    <p className="m-0 mt-3 rounded-xl border border-[color-mix(in_srgb,var(--color-primary)_20%,transparent)] bg-primary-subtle/50 px-3.5 py-2.5 text-xs font-normal text-black">
      {children}
    </p>
  );
}

function PolicyNav() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Policies">
      <p className="m-0 mb-2 hidden px-1 text-xs font-semibold tracking-[0.14em] text-black uppercase lg:block">All policies</p>
      <ul className="thin-scrollbar -mx-4 my-0 flex list-none gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:p-0">
        {POLICY_LINKS.map(({ to, label, icon: NavIcon }) => {
          const active = decodeURIComponent(pathname) === to;
          return (
            <li key={to} className="shrink-0">
              <Link
                to={to}
                aria-current={active ? 'page' : undefined}
                ref={active ? (el) => el?.scrollIntoView({ block: 'nearest', inline: 'center' }) : undefined}
                className={cn(
                  'flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold whitespace-nowrap no-underline transition-colors lg:rounded-xl lg:px-3.5 lg:py-2.5 lg:text-sm',
                  active
                    ? 'bg-white text-primary shadow-[0_1px_3px_rgb(0_0_0/0.08)] ring-1 ring-[color-mix(in_srgb,var(--color-primary)_30%,transparent)]'
                    : 'bg-white text-black ring-1 ring-black/[0.06] hover:text-primary lg:bg-transparent lg:ring-0 lg:hover:bg-white'
                )}
              >
                <NavIcon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * Shared layout for every policy page: title block, policy switcher,
 * sections in the Accordion (first one open), and a help band.
 *
 *   <PolicyLayout icon={ShieldCheck} title="Privacy policy" intro="…"
 *     sections={[{ title: 'Information we collect', icon: Database, content: <PolicyList items={[…]} /> }]} />
 */
export default function PolicyLayout({ icon, title, intro, sections, footnote }) {
  const items = sections.map((section, index) => ({
    value: `section-${index}`,
    title: (
      <span className="flex min-w-0 items-center gap-3">
        {section.icon && <PremiumIcon icon={section.icon} tone="silver" size="sm" className="size-8" />}
        <span>{section.title}</span>
      </span>
    ),
    content: <div className={cn(section.icon && 'sm:pl-11')}>{section.content}</div>,
  }));

  return (
    <div className="bg-primary-subtle/40 px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <aside className="min-w-0 lg:sticky lg:top-[8.5rem] lg:self-start">
          <PolicyNav />
        </aside>

        <div className="flex min-w-0 flex-col gap-6">
          <header className="flex items-start gap-4">
            <PremiumIcon icon={icon} size="lg" />
            <div className="min-w-0">
              <p className="m-0 text-xs font-semibold tracking-[0.18em] text-primary uppercase">BMG Jewellers</p>
              <h1 className="m-0 mt-1 text-2xl font-semibold text-black sm:text-3xl">{title}</h1>
              {intro && <p className="m-0 mt-2 max-w-2xl text-sm leading-relaxed font-normal text-black">{intro}</p>}
            </div>
          </header>

          <Accordion
            multiple
            defaultValue={[items[0]?.value]}
            className={cn(card, 'divide-black/[0.06] border px-4 sm:px-5')}
            items={items}
          />

          {footnote && <p className="m-0 px-1 text-xs font-normal text-black">{footnote}</p>}

          <section className="relative overflow-hidden rounded-card bg-[linear-gradient(135deg,#111_0%,#1d1d1d_55%,color-mix(in_srgb,var(--color-primary)_55%,#111)_130%)] px-6 py-7 sm:px-8">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-10 size-72 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-primary)_35%,transparent),transparent_70%)]"
            />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="m-0 text-base font-semibold text-white">Questions about this policy?</h2>
                <p className="m-0 mt-1 text-sm font-normal text-white">Call or WhatsApp us and we&apos;ll explain anything.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href="tel:7094670946" className={cn(buttonVariants({ variant: 'glass', glass: true }), 'text-white no-underline')}>
                  <Phone aria-hidden="true" />
                  70946 70946
                </a>
                <Link to="/contact" className={cn(buttonVariants({ glass: true }), 'no-underline')}>
                  Contact us
                  <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
