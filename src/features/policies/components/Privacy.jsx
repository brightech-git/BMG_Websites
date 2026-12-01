import { Ban, Database, LockKeyhole, Share2, ShieldCheck, Sparkles } from 'lucide-react';
import PolicyLayout, { PolicyList } from './PolicyLayout';

const sections = [
  {
    title: 'Information we collect',
    icon: Database,
    content: (
      <PolicyList
        items={[
          'Personal identification details (name, email, phone number)',
          'Device information and browsing history',
          'Location and IP address',
        ]}
      />
    ),
  },
  {
    title: 'How we use your data',
    icon: Sparkles,
    content: (
      <PolicyList
        items={[
          'To improve our services and personalise your experience',
          'To communicate offers or important updates',
          'For analytics and security enhancement',
        ]}
      />
    ),
  },
  {
    title: "What we don't do",
    icon: Ban,
    content: <PolicyList items={['We do not sell your personal information', 'We do not track your location without consent']} />,
  },
  {
    title: 'Data sharing',
    icon: Share2,
    content: (
      <PolicyList
        items={[
          'We do not share your data with unaffiliated third parties',
          'We may share data with trusted service providers',
          'We may share data when legally required',
        ]}
      />
    ),
  },
  {
    title: 'Data security',
    icon: LockKeyhole,
    content: <p className="m-0">Your data is encrypted and stored securely, as per industry standards.</p>,
  },
];

const PrivacyPolicy = () => (
  <PolicyLayout
    icon={ShieldCheck}
    title="Privacy policy"
    intro="What we collect when you shop with us, how we use it, and how we keep it safe."
    sections={sections}
  />
);

export default PrivacyPolicy;
