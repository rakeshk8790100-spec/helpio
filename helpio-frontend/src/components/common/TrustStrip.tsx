import { Camera, KeyRound, MessageCircle, ShieldCheck } from 'lucide-react';
import ListRow from '@/components/ui/ListRow';
import type { RowTint } from '@/components/ui/ListRow';
import ListSection from '@/components/ui/ListSection';

// Copy is written for both sides: customers are protected, providers are guaranteed payment.
const ITEMS: { Icon: typeof ShieldCheck; tint: RowTint; title: string; text: string }[] = [
  { Icon: ShieldCheck, tint: 'emerald', title: 'Pay for approved work', text: 'Approve each stage with photos, then pay through Helpio.' },
  { Icon: KeyRound, tint: 'amber', title: 'Start PIN', text: 'Work begins only when the customer shares a one-time PIN.' },
  { Icon: Camera, tint: 'sky', title: 'Proof at every 25%', text: 'Photos and video for each stage keep everyone in sync.' },
  { Icon: MessageCircle, tint: 'indigo', title: 'Masked chat', text: 'Talk inside Helpio without sharing phone numbers.' },
];

/** Explains Helpio's trust model as a grouped list. */
const TrustStrip = ({ title = 'How Helpio protects you' }: { title?: string }) => (
  <ListSection title={title}>
    {ITEMS.map(({ Icon, tint, title: itemTitle, text }) => (
      <ListRow key={itemTitle} Icon={Icon} tint={tint} title={itemTitle} subtitle={text} />
    ))}
  </ListSection>
);

export default TrustStrip;
