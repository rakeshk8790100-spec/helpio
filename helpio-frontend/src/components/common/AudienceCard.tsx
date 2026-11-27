import { ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const TONES = {
  brand: {
    card: 'bg-white',
    icon: 'bg-indigo-600 text-white',
    eyebrow: 'text-indigo-600',
    title: 'text-slate-900',
    text: 'text-slate-500',
    cta: 'bg-indigo-600 text-white active:bg-indigo-700',
  },
  dark: {
    card: 'bg-slate-900',
    icon: 'bg-amber-400 text-slate-900',
    eyebrow: 'text-amber-300',
    title: 'text-white',
    text: 'text-white/70',
    cta: 'bg-white/15 text-white active:bg-white/25',
  },
};

interface Props {
  Icon: LucideIcon;
  eyebrow: string;
  title: string;
  /** Short value line, e.g. "Quotes in minutes" or "Earn up to ₹45k/mo" */
  highlight: string;
  ctaLabel: string;
  onClick: () => void;
  tone?: keyof typeof TONES;
}

/** Entry card for one audience on a shared page (e.g. "I need help" / "I want to earn"). */
const AudienceCard = ({ Icon, eyebrow, title, highlight, ctaLabel, onClick, tone = 'brand' }: Props) => {
  const t = TONES[tone];
  return (
    <div className={`flex flex-col rounded-3xl p-4 ${t.card}`}>
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${t.icon}`}>
        <Icon size={20} />
      </span>
      <div className={`mt-3 text-footnote font-semibold ${t.eyebrow}`}>{eyebrow}</div>
      <div className={`mt-0.5 text-headline leading-tight ${t.title}`}>{title}</div>
      <div className={`mt-1 text-footnote ${t.text}`}>{highlight}</div>
      <button
        type="button"
        onClick={onClick}
        className={`mt-4 flex h-10 items-center justify-center gap-0.5 rounded-full text-subhead font-semibold ${t.cta}`}
      >
        {ctaLabel}
        <ChevronRight size={16} />
      </button>
    </div>
  );
};

export default AudienceCard;
