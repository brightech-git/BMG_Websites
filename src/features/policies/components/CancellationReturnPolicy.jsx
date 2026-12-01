import { Ban, ClipboardList, PackageX, RotateCcw, XCircle } from 'lucide-react';
import PolicyLayout, { PolicyList } from './PolicyLayout';

const nonReturnable = [
  { title: 'Customised products', desc: 'Made-to-order or personalised items' },
  { title: 'Used or tampered items', desc: 'Showing signs of use or tampering' },
  { title: 'Gold-polished items', desc: 'Due to handmade nature and lighting variations' },
];

const steps = [
  'Contact us with your order ID and product pictures by email or WhatsApp.',
  'Our team reviews the request and approves the return if eligible.',
  'A reverse pickup is arranged where available.',
  'After a quality check, the refund or replacement is processed.',
];

const sections = [
  {
    title: 'Order cancellation',
    icon: XCircle,
    content: (
      <PolicyList
        items={[
          'Orders can be cancelled within 2 hours by email, WhatsApp or phone.',
          'Cancellation requests after dispatch, or for customised products, are not accepted.',
          'For prepaid cancellations, the full refund is issued within 7–10 days.',
        ]}
      />
    ),
  },
  {
    title: 'Return policy',
    icon: RotateCcw,
    content: (
      <>
        <p className="m-0 mb-2">A return is accepted when:</p>
        <PolicyList
          items={[
            'The item received is damaged, defective or incorrect.',
            'The return request is raised within 48 hours of delivery.',
            'The product is unused, unworn and unwashed, with original tags, invoice, packaging and certificates.',
          ]}
        />
      </>
    ),
  },
  {
    title: 'Non-returnable items',
    icon: PackageX,
    content: (
      <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-3">
        {nonReturnable.map(({ title, desc }) => (
          <li key={title} className="rounded-xl border border-black/[0.06] bg-primary-subtle/40 p-3.5">
            <p className="m-0 flex items-center gap-1.5 text-sm font-semibold text-black">
              <Ban className="size-3.5 text-primary" strokeWidth={2} aria-hidden="true" />
              {title}
            </p>
            <p className="m-0 mt-1 text-xs font-normal text-black">{desc}</p>
          </li>
        ))}
      </ul>
    ),
  },
  {
    title: 'Return procedure',
    icon: ClipboardList,
    content: (
      <ol className="m-0 grid list-none gap-3 p-0">
        {steps.map((step, index) => (
          <li key={step} className="flex items-start gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-white">{index + 1}</span>
            <span className="pt-0.5">{step}</span>
          </li>
        ))}
      </ol>
    ),
  },
];

const CancellationReturnPolicy = () => (
  <PolicyLayout
    icon={RotateCcw}
    title="Cancellation & return policy"
    intro="When you can cancel an order, which items can be returned, and how a return works."
    sections={sections}
  />
);

export default CancellationReturnPolicy;
