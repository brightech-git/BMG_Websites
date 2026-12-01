import { CreditCard, Fingerprint, Handshake, Landmark, Scale, ScanSearch, Truck } from 'lucide-react';
import PolicyLayout, { PolicyList } from './PolicyLayout';

const sections = [
  {
    title: 'Legal & regulatory compliance',
    icon: Landmark,
    items: [
      'Compliance with BIS and hallmarking norms where applicable.',
      'Maintenance of GST registration and proper invoicing.',
      'Adherence to e-commerce regulations under Indian law.',
      'Anti-money-laundering checks for suspicious or unusually large transactions.',
    ],
  },
  {
    title: 'Authentication & valuation',
    icon: ScanSearch,
    items: [
      "Every product is clearly described as 'Silver Jewellery with Gold Polish'.",
      'Transparent listings with weight, finish and material details.',
      'Valuation based on the silver base and gold-polish category (not bullion).',
    ],
  },
  {
    title: 'Secure payment methods',
    icon: CreditCard,
    items: [
      'Payments accepted only through secure, PCI-DSS compliant gateways.',
      'UPI, net banking and major credit and debit cards supported.',
      'No cash handling for online orders.',
    ],
  },
  {
    title: 'Shipping & insurance',
    icon: Truck,
    items: [
      'Orders ship only with reputed logistics partners, with tracking.',
      'Insurance covers loss or damage during transit.',
      'Tamper-proof packaging prevents substitution or pilferage.',
    ],
  },
  {
    title: 'Customer disputes & grievances',
    icon: Handshake,
    items: [
      'A clear return and refund policy is published on the website.',
      'A dedicated support team handles order and payment issues.',
      'Dispute resolution follows consumer protection law.',
    ],
  },
  {
    title: 'Fraud prevention & monitoring',
    icon: Fingerprint,
    items: [
      'Transaction monitoring to detect unusual purchase patterns.',
      'OTP and CVV validation for all payments.',
      'Address verification for first-time and high-value buyers.',
    ],
  },
].map(({ items, ...section }) => ({ ...section, content: <PolicyList items={items} /> }));

const PolicyPage = () => (
  <PolicyLayout
    icon={Scale}
    title="Risk mitigation & compliance"
    intro="We sell silver jewellery with gold polish: lifestyle jewellery, not investment-grade bullion. These are the processes that keep every order secure and compliant."
    sections={sections}
    footnote="Through these measures we keep the risks of selling silver jewellery online low, stay compliant with regulations and keep shopping secure and transparent."
  />
);

export default PolicyPage;
