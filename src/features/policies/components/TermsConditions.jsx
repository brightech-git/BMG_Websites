import { Ban, Copyright, CreditCard, FileText, Gem, Image, Scale, Tag, TriangleAlert } from 'lucide-react';
import PolicyLayout, { PolicyList, PolicyNote } from './PolicyLayout';

const sections = [
  {
    title: 'Product representation',
    icon: Image,
    content: (
      <>
        <PolicyList
          items={[
            'Images are for reference only. Minor variations may occur.',
            'All products are handcrafted, so slight irregularities are natural.',
          ]}
        />
        <PolicyNote>For exact details, contact us before ordering.</PolicyNote>
      </>
    ),
  },
  {
    title: 'Pricing',
    icon: Tag,
    content: (
      <>
        <PolicyList items={['All prices are in INR and inclusive of GST.', 'Prices may change without prior notice.']} />
        <PolicyNote>The final amount charged is the one shown at checkout.</PolicyNote>
      </>
    ),
  },
  {
    title: 'Payments',
    icon: CreditCard,
    content: (
      <PolicyList
        items={[
          'Online payments: UPI, debit and credit cards, net banking.',
          'Cash on delivery: selected PIN codes only. A ₹50 COD fee may apply.',
        ]}
      />
    ),
  },
  {
    title: 'Cancellation & returns',
    icon: Ban,
    content: (
      <>
        <PolicyList
          items={[
            'We do not accept returns or exchanges on online orders.',
            'Orders can be cancelled before dispatch. Cancellation charges are applicable.',
            'Customised or made-to-order products cannot be cancelled.',
          ]}
        />
        <PolicyNote>Please check the size, weight and product details before you place an order.</PolicyNote>
      </>
    ),
  },
  {
    title: 'Product use & care',
    icon: Gem,
    content: (
      <>
        <PolicyList
          items={[
            'Handle gold-polished jewellery with care. Avoid water and chemicals.',
            'Store in a dry pouch when not in use.',
            'Polish durability is not guaranteed, as it depends on usage.',
          ]}
        />
        <PolicyNote>Ask us for maintenance tips to extend product life.</PolicyNote>
      </>
    ),
  },
  {
    title: 'Limitation of liability',
    icon: TriangleAlert,
    content: (
      <>
        <p className="m-0 mb-2">BMG Jewellers is not liable for:</p>
        <PolicyList items={['Shipping delays or damage', 'Force majeure events', 'Improper use or care']} />
      </>
    ),
  },
  {
    title: 'Intellectual property',
    icon: Copyright,
    content: (
      <>
        <p className="m-0 mb-2">Content and images on this website may not be:</p>
        <PolicyList items={['Copied or redistributed without permission', 'Used commercially', 'Altered or modified']} />
      </>
    ),
  },
  {
    title: 'Governing law',
    icon: Scale,
    content: (
      <>
        <PolicyList items={['These terms are governed by Indian law.', 'Disputes will be settled in Madurai, Tamil Nadu.']} />
        <PolicyNote>Contact us before placing an order if you have any questions.</PolicyNote>
      </>
    ),
  },
];

const TermsConditions = () => (
  <PolicyLayout
    icon={FileText}
    title="Terms & conditions"
    intro="The terms that apply when you browse and buy from BMG Jewellers."
    sections={sections}
  />
);

export default TermsConditions;
