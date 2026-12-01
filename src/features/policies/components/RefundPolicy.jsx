import { CalendarClock, CloudLightning, Package, PackageCheck, Truck, Undo2 } from 'lucide-react';
import PolicyLayout, { PolicyList } from './PolicyLayout';

const sections = [
  {
    title: 'General shipping',
    icon: Truck,
    content: (
      <p className="m-0">
        We ship purchased orders securely anywhere within India, to all towns, cities and villages. Our operations team
        works to deliver every order accurately, in perfect condition and on time. Please give the recipient&apos;s full
        name, address and contact number.
      </p>
    ),
  },
  {
    title: 'Delivery schedule',
    icon: CalendarClock,
    content: (
      <PolicyList
        items={[
          'We aim to deliver within 3 to 7 working days, depending on product availability.',
          'Some pieces take longer to design or procure. We will tell you promptly if so.',
          'Delivery is subject to the terms of the courier or shipping agent.',
          'Errors in recipient details may prevent delivery.',
          'Estimated delivery time starts from the dispatch date and may vary.',
          'Orders are processed for shipping only after payment is approved.',
        ]}
      />
    ),
  },
  {
    title: 'Shipment procedure',
    icon: PackageCheck,
    content: (
      <PolicyList
        items={[
          'Shipments are delivered only to the address you confirmed.',
          'Gift shipments need the recipient’s signature.',
          'Our support team may contact you to confirm the address or availability.',
          'Track your shipment with the courier. We are not responsible for courier or statutory delays.',
        ]}
      />
    ),
  },
  {
    title: 'Force majeure',
    icon: CloudLightning,
    content: (
      <p className="m-0">
        Delays or failed deliveries caused by events beyond our control (natural disasters, strikes, government
        restrictions and similar) are excused, and BMG Jewellers is not responsible for them.
      </p>
    ),
  },
  {
    title: 'Return shipments',
    icon: Undo2,
    content: (
      <PolicyList
        items={[
          'If a package looks damaged or tampered with, refuse delivery and return it.',
          'The courier may try delivery twice more. If it is still not received, it returns to us and shipping and handling charges are borne by the customer.',
        ]}
      />
    ),
  },
  {
    title: 'Packaging',
    icon: Package,
    content: (
      <p className="m-0">
        Every item is packed carefully in a shockproof box with a tamper-proof seal. Gift packaging is available on
        request.
      </p>
    ),
  },
];

const ShippingPolicy = () => (
  <PolicyLayout
    icon={Truck}
    title="Shipping policy"
    intro="How we ship your order, how long it takes and what happens if something goes wrong."
    sections={sections}
  />
);

export default ShippingPolicy;
