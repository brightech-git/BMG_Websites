import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Coins, Gem, PencilRuler, RotateCcw, ShieldCheck } from 'lucide-react';
import { PremiumIcon } from '@/components/ui';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const card = 'rounded-card border border-black/[0.06] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const REASONS = [
  {
    icon: Coins,
    title: 'Live-rate pricing',
    text: "Prices follow the day's silver rate, with weight and making charges shown openly on every piece.",
  },
  {
    icon: BadgeCheck,
    title: '92.5 BIS hallmarked',
    text: 'Every jewellery piece is 92.5 sterling silver, carrying the 925 hallmark wherever applicable.',
  },
  {
    icon: ShieldCheck,
    title: 'Insured, sealed delivery',
    text: 'Orders ship fully insured in tamper-proof packaging, and every packing is recorded on video.',
  },
  {
    icon: RotateCcw,
    title: 'Easy returns',
    text: 'Received a damaged, defective or wrong piece? Raise a return within 48 hours of delivery.',
    link: { to: '/cancellation-return-policy', label: 'Return policy' },
  },
  {
    icon: Gem,
    title: 'Buy-back at live rate',
    text: 'We buy back our silver based on its purity and the live silver rate on the day.',
  },
  {
    icon: PencilRuler,
    title: 'Custom designs',
    text: 'Have something in mind? We make custom orders for jewellery and silver articles.',
  },
];

function Eyebrow({ children, className }) {
  return (
    <p className={cn('m-0 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-primary uppercase', className)}>
      <span aria-hidden="true" className="h-px w-6 bg-primary" />
      {children}
    </p>
  );
}

const WhyChooseUs = () => (
  <div className="bg-primary-subtle/40 px-4 py-10 sm:px-6 sm:py-14">
    <div className="mx-auto flex max-w-6xl flex-col gap-12 sm:gap-16">
      <header className="mx-auto max-w-2xl text-center">
        <Eyebrow className="justify-center">Why BMG Jewellers</Eyebrow>
        <h1 className="m-0 mt-3 text-2xl leading-tight font-semibold text-black sm:text-3xl">
          Silver you can <span className="text-primary">trust</span>, at a price you can see
        </h1>
        <p className="m-0 mt-3 text-sm leading-relaxed font-normal text-black sm:text-base">
          Six simple reasons shoppers in Madurai and across India choose us.
        </p>
      </header>

      <ol className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {REASONS.map(({ icon, title, text, link }, index) => (
          <li
            key={title}
            className={cn(
              card,
              'group relative flex flex-col overflow-hidden p-6 transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_color-mix(in_srgb,var(--color-primary)_60%,transparent)]'
            )}
          >
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100" />
            <span aria-hidden="true" className="absolute top-5 right-6 text-xs font-semibold tabular-nums text-black/25">
              {String(index + 1).padStart(2, '0')}
            </span>
            <PremiumIcon icon={icon} tone="silver" size="lg" />
            <h2 className="m-0 mt-4 text-base font-semibold text-black">{title}</h2>
            <p className="m-0 mt-1.5 text-sm leading-relaxed font-normal text-black">{text}</p>
            {link && (
              <Link to={link.to} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary no-underline hover:underline">
                {link.label}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            )}
          </li>
        ))}
      </ol>

      <section className="relative overflow-hidden rounded-card bg-[linear-gradient(135deg,#111_0%,#1d1d1d_55%,color-mix(in_srgb,var(--color-primary)_55%,#111)_130%)] px-6 py-10 text-center sm:px-12 sm:py-12">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 size-80 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-primary)_35%,transparent),transparent_70%)]"
        />
        <div className="relative mx-auto max-w-xl">
          <h2 className="m-0 text-lg font-semibold text-white sm:text-xl">Find a piece you&apos;ll keep for years</h2>
          <p className="m-0 mt-2 text-sm font-normal text-white">Browse the collection, or read the answers to common questions first.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/products-page" className={cn(buttonVariants({ glass: true }), 'no-underline')}>
              Shop the collection
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link to="/faq" className={cn(buttonVariants({ variant: 'glass', glass: true }), 'text-white no-underline')}>
              Read the FAQs
            </Link>
          </div>
        </div>
      </section>
    </div>
  </div>
);

export default WhyChooseUs;
