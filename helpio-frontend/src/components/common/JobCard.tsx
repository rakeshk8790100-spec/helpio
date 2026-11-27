import { ChevronRight } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import type { BadgeTone } from '@/components/ui/StatusBadge';
import { formatINR } from '@/lib/utils';

interface Props {
  title: string;
  /** e.g. "Plumbing · Indiranagar" */
  meta: string;
  badge: { label: string; tone: BadgeTone };
  /** Shown on the right, e.g. the lowest quote */
  amount?: number | null;
  amountLabel?: string;
  urgent?: boolean;
  onClick: () => void;
  /** A row inside a ListSection (hairline separators) instead of a standalone card */
  grouped?: boolean;
}

/** One of the customer's jobs in a list: title, status and the number that matters next. */
const JobCard = ({ title, meta, badge, amount, amountLabel, urgent = false, onClick, grouped = false }: Props) => (
  <button
    type="button"
    onClick={onClick}
    className={`relative flex w-full items-center gap-3 bg-white px-4 py-3 text-left transition-colors active:bg-slate-100 ${
      grouped ? '' : 'rounded-2xl'
    }`}
  >
    {grouped && <span aria-hidden className="absolute top-0 right-0 left-4 h-px bg-slate-200/80 [:first-child>&]:hidden" />}
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-1.5">
        <StatusBadge label={badge.label} tone={badge.tone} />
        {urgent && <StatusBadge label="Urgent" tone="error" />}
      </div>
      <div className="mt-1 truncate text-headline text-slate-900">{title}</div>
      <div className="mt-0.5 truncate text-footnote text-slate-500">{meta}</div>
    </div>
    {amount != null && (
      <div className="shrink-0 text-right">
        {amountLabel && <div className="text-caption text-slate-500">{amountLabel}</div>}
        <div className="text-headline text-slate-900">{formatINR(amount)}</div>
      </div>
    )}
    <ChevronRight size={18} className="-mr-1 shrink-0 text-slate-300" />
  </button>
);

export default JobCard;
