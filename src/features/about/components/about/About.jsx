import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Eye, Gem, Handshake, MapPin, Sparkles, Target } from 'lucide-react';
import { PremiumIcon } from '@/components/ui';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import storeImage from '../../../../assets/images/store.jpg';

const card = 'rounded-card border border-black/[0.06] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const VALUES = [
  {
    icon: Gem,
    title: 'Hallmarked purity',
    text: 'Every piece is 92.5 BIS hallmarked sterling silver, so what you buy is exactly what it says.',
  },
  {
    icon: Handshake,
    title: 'Honest pricing',
    text: 'Clear weights, clear rates and no hidden charges, on every bill.',
  },
  {
    icon: Sparkles,
    title: 'Craft meets design',
    text: 'Traditional handwork, shaped into designs made for how you wear jewellery today.',
  },
];

const HIGHLIGHTS = [
  { icon: BadgeCheck, label: '92.5 BIS hallmarked' },
  { icon: MapPin, label: 'West Masi Street, Madurai' },
  { icon: Handshake, label: 'Family-run, built on trust' },
];

function Eyebrow({ children, className }) {
  return (
    <p className={cn('m-0 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-primary uppercase', className)}>
      <span aria-hidden="true" className="h-px w-6 bg-primary" />
      {children}
    </p>
  );
}

function Hero() {
  return (
    <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
      <div>
        <Eyebrow>About BMG Jewellers</Eyebrow>
        <h1 className="m-0 mt-3 text-2xl leading-tight font-semibold text-black sm:text-3xl">
          Madurai&apos;s home of <span className="text-primary">92.5 hallmarked silver</span>
        </h1>
        <p className="m-0 mt-4 max-w-xl text-sm leading-relaxed font-normal text-black sm:text-base">
          What began as a small family business is now one of India&apos;s largest 92.5 hallmark silver showrooms. We still
          work the way we started: genuine silver, fair prices and care for every customer who walks in.
        </p>
        <ul className="m-0 mt-6 flex list-none flex-wrap gap-2 p-0">
          {HIGHLIGHTS.map(({ icon: HighlightIcon, label }) => (
            <li
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black shadow-[0_1px_2px_rgb(0_0_0/0.05)] ring-1 ring-black/[0.06]"
            >
              <HighlightIcon className="size-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link to="/products-page" className={cn(buttonVariants({ glass: true }), 'no-underline')}>
            Shop the collection
            <ArrowRight aria-hidden="true" />
          </Link>
          <Link to="/contact" className={cn(buttonVariants({ variant: 'outline', glass: true }), 'no-underline')}>
            Contact us
          </Link>
        </div>
      </div>

      <figure className="relative m-0">
        <span
          aria-hidden="true"
          className="absolute -inset-3 -z-10 rounded-[calc(var(--radius-card,1rem)+0.75rem)] bg-[linear-gradient(140deg,color-mix(in_srgb,var(--color-primary)_22%,white),transparent_60%)]"
        />
        <img
          src={storeImage}
          alt="The BMG Jewellers showroom on West Masi Street, Madurai, lit up at night"
          className="aspect-[2/1] w-full rounded-card object-cover shadow-[0_30px_60px_-30px_rgb(0_0_0/0.55)]"
        />
      </figure>
    </section>
  );
}

function Values() {
  return (
    <section aria-labelledby="about-values">
      <div className="text-center">
        <Eyebrow className="justify-center">Why BMG</Eyebrow>
        <h2 id="about-values" className="m-0 mt-2 text-xl font-semibold text-black sm:text-2xl">
          What we stand for
        </h2>
      </div>
      <ul className="m-0 mt-8 grid list-none gap-4 p-0 sm:grid-cols-3">
        {VALUES.map(({ icon, title, text }) => (
          <li
            key={title}
            className={cn(card, 'group relative overflow-hidden p-6 transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_color-mix(in_srgb,var(--color-primary)_60%,transparent)]')}
          >
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100" />
            <PremiumIcon icon={icon} tone="silver" size="lg" />
            <h3 className="m-0 mt-4 text-base font-semibold text-black">{title}</h3>
            <p className="m-0 mt-1.5 text-sm leading-relaxed font-normal text-black">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function MissionVision() {
  const items = [
    {
      icon: Target,
      label: 'Our mission',
      text: 'Make beautifully made, genuine silver jewellery easy to own, with no hidden costs.',
    },
    {
      icon: Eye,
      label: 'Our vision',
      text: 'Take the same personal care that built our Madurai showroom to customers across South India and beyond.',
    },
  ];
  return (
    <section className="grid gap-4 sm:grid-cols-2" aria-label="Mission and vision">
      {items.map(({ icon, label, text }) => (
        <article key={label} className={cn(card, 'flex gap-4 p-6')}>
          <PremiumIcon icon={icon} size="md" />
          <div>
            <h2 className="m-0 text-xs font-semibold tracking-[0.18em] text-primary uppercase">{label}</h2>
            <p className="m-0 mt-2 text-base leading-relaxed font-normal text-black">{text}</p>
          </div>
        </article>
      ))}
    </section>
  );
}

function Promise() {
  return (
    <section className="relative overflow-hidden rounded-card bg-[linear-gradient(135deg,#111_0%,#1d1d1d_55%,color-mix(in_srgb,var(--color-primary)_55%,#111)_130%)] px-6 py-10 text-center sm:px-12 sm:py-14">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 size-80 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-primary)_35%,transparent),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-2xl">
        <p className="m-0 text-xs font-semibold tracking-[0.18em] text-white uppercase">Our promise</p>
        <p className="m-0 mt-4 text-lg leading-relaxed font-normal text-white sm:text-xl">
          Exceptional value, careful craftsmanship and the same trust our customers have placed in us for generations.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/products-page" className={cn(buttonVariants({ glass: true }), 'no-underline')}>
            Explore the collection
            <ArrowRight aria-hidden="true" />
          </Link>
          <Link
            to="/contactstore"
            className={cn(buttonVariants({ variant: 'glass', glass: true }), 'text-white no-underline')}
          >
            <MapPin aria-hidden="true" />
            Visit the showroom
          </Link>
        </div>
      </div>
    </section>
  );
}

const BMGAboutUs = () => (
  <div className="bg-primary-subtle/40 px-4 py-10 sm:px-6 sm:py-14">
    <div className="mx-auto max-w-6xl space-y-14 sm:space-y-20">
      <Hero />
      <Values />
      <MissionVision />
      <Promise />
    </div>
  </div>
);

export default BMGAboutUs;
