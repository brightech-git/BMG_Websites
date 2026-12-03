import { Ban, PackageX, XCircle } from 'lucide-react';
import PolicyLayout, { PolicyList, PolicyNote } from './PolicyLayout';

const sections = [
  {
    title: 'Order cancellation',
    icon: XCircle,
    content: (
      <>
        <PolicyList
          items={[
            'Orders can be cancelled within 2 hours by email, WhatsApp or phone.',
            'Cancellation requests after dispatch, or for customised products, are not accepted.',
            'Cancellation charges are applicable on every cancelled order.',
            'For prepaid orders, the amount after cancellation charges is refunded within 7–10 days.',
          ]}
        />
        <PolicyNote>Cancellation charges are deducted from the amount refunded.</PolicyNote>
      </>
    ),
  },
  {
    title: 'No returns',
    icon: Ban,
    content: (
      <>
        <PolicyList
          items={[
            'We do not accept returns or exchanges on online orders.',
            'Please check the size, weight and product details before you place an order.',
          ]}
        />
        <PolicyNote>Have a question about a piece? Contact us before ordering and we will help.</PolicyNote>
      </>
    ),
  },
  {
    title: 'Not cancellable',
    icon: PackageX,
    content: (
      <PolicyList
        items={[
          'Customised or made-to-order products',
          'Orders that have already been dispatched',
        ]}
      />
    ),
  },
];

const CancellationReturnPolicy = () => (
  <PolicyLayout
    icon={XCircle}
    title="Cancellation policy"
    intro="When you can cancel an order, the charges that apply, and why online orders can't be returned."
    sections={sections}
  />
);

export default CancellationReturnPolicy;
