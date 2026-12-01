import { Clock3, IndianRupee, MapPin, Navigation, Package, Timer, Truck } from 'lucide-react';
import PolicyLayout, { PolicyList } from './PolicyLayout';
import deliverImage from './delivery/delivery-logo.svg';
import blueDart from './delivery/blue dart.png';
import dhl from './delivery/dhl-express.svg';
import indiaPost from './delivery/india-post.png';

function InfoTiles({ tiles }) {
  return (
    <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
      {tiles.map(({ title, text, tone }) => (
        <li key={title} className="rounded-xl border border-black/[0.06] bg-primary-subtle/40 p-3.5">
          <p className={`m-0 text-sm font-semibold ${tone === 'success' ? 'text-success' : 'text-black'}`}>{title}</p>
          <p className="m-0 mt-0.5 text-xs font-normal text-black">{text}</p>
        </li>
      ))}
    </ul>
  );
}

const sections = [
  {
    title: 'Shipping coverage',
    icon: MapPin,
    content: <p className="m-0">We deliver to all locations in India. International shipping is not available at this time.</p>,
  },
  {
    title: 'Processing time',
    icon: Timer,
    content: (
      <PolicyList
        items={[
          'Orders are usually processed within 1–3 business days of payment confirmation.',
          'Custom-made or bulk orders may take 5–7 business days.',
          'Orders are processed on business days (Monday–Saturday), excluding public holidays.',
        ]}
      />
    ),
  },
  {
    title: 'Shipping partners',
    icon: Truck,
    content: (
      <>
        <p className="m-0">We work with leading, reliable couriers for safe and timely delivery.</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {[
            [deliverImage, 'Delivery partner'],
            [blueDart, 'Blue Dart'],
            [dhl, 'DHL Express'],
            [indiaPost, 'India Post'],
          ].map(([src, alt]) => (
            <span key={alt} className="grid h-12 w-24 place-items-center rounded-xl border border-black/[0.06] bg-white p-2">
              <img src={src} alt={alt} className="max-h-full max-w-full object-contain" />
            </span>
          ))}
        </div>
      </>
    ),
  },
  {
    title: 'Shipping charges',
    icon: IndianRupee,
    content: (
      <InfoTiles
        tiles={[
          { title: 'Free shipping', text: 'On all orders above ₹2,000', tone: 'success' },
          { title: 'Standard shipping', text: 'Flat ₹99 on orders below ₹2,000' },
        ]}
      />
    ),
  },
  {
    title: 'Delivery time',
    icon: Clock3,
    content: (
      <>
        <InfoTiles
          tiles={[
            { title: 'Metro cities', text: '2–5 business days' },
            { title: 'Tier 2 & rural areas', text: '5–8 business days' },
          ]}
        />
        <p className="m-0 mt-3 text-xs">Delivery times may vary with location and courier availability.</p>
      </>
    ),
  },
  {
    title: 'Tracking your order',
    icon: Navigation,
    content: (
      <p className="m-0">
        After dispatch you receive a tracking number and courier details by SMS or email, so you can follow the shipment
        in real time.
      </p>
    ),
  },
  {
    title: 'Packaging',
    icon: Package,
    content: (
      <p className="m-0">
        Each product is packed in tamper-evident, water-resistant, cushioned packaging so it reaches you in perfect
        condition.
      </p>
    ),
  },
];

const DeliveryShippingPolicy = () => (
  <PolicyLayout
    icon={Clock3}
    title="Delivery times & charges"
    intro="Where we deliver, how long it takes and what it costs."
    sections={sections}
  />
);

export default DeliveryShippingPolicy;
