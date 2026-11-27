import { Button } from 'antd';
import { BadgeCheck, ChevronRight, MapPin } from 'lucide-react';
import type { CustomerQuote } from '@/common/CommonDto';
import { QuoteStatus } from '@/common/CommonEnum';
import Avatar from '@/components/ui/Avatar';
import StatusBadge from '@/components/ui/StatusBadge';
import { formatINR } from '@/lib/utils';
import { PROFICIENCY_LABEL } from './proficiency';

interface Props {
  quote: CustomerQuote;
  /** Lowest pending quote on the job */
  cheapest?: boolean;
  /** Opens the pro's profile from their name and avatar */
  onOpenPro?: () => void;
  /** Pending quotes on an open job: hire this pro, or turn the quote down (the screen asks to confirm) */
  onAccept?: () => void;
  onReject?: () => void;
  /** Which action is in progress */
  acting?: 'accept' | 'reject' | null;
  /** Another quote is being answered; wait */
  disabled?: boolean;
}

/** One provider's quote, as the customer sees it before hire: "Ravi S.", experience, ~distance, price and note. */
const QuoteCard = ({ quote, cheapest = false, onOpenPro, onAccept, onReject, acting = null, disabled = false }: Props) => {
  const experience = [
    quote.proficiency && PROFICIENCY_LABEL[quote.proficiency],
    quote.yearsExperience !== null && `${quote.yearsExperience} yrs`,
  ].filter(Boolean).join(' · ');
  const pro = (
    <>
      <Avatar name={quote.providerLabel} src={quote.avatarUrl} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-subhead font-semibold text-slate-900">{quote.providerLabel}</span>
          <BadgeCheck size={14} className="shrink-0 text-indigo-500" aria-label="Helpio pro" />
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-footnote text-slate-500">
          {experience && <span>{experience}</span>}
          {quote.approxDistanceKm !== null && (
            <span className="flex items-center gap-0.5">
              <MapPin size={11} />~{quote.approxDistanceKm} km away
            </span>
          )}
        </div>
        {onOpenPro && (
          <span className="mt-1 flex items-center text-footnote font-semibold text-indigo-600">
            View profile <ChevronRight size={14} />
          </span>
        )}
      </div>
    </>
  );

  return (
    <div className="rounded-3xl bg-white p-4">
      <div className="flex items-start gap-3">
        {onOpenPro ? (
          <button
            type="button"
            onClick={onOpenPro}
            aria-label={`View ${quote.providerLabel}'s profile`}
            className="flex min-w-0 flex-1 items-start gap-3 text-left active:opacity-70"
          >
            {pro}
          </button>
        ) : (
          <div className="flex min-w-0 flex-1 items-start gap-3">{pro}</div>
        )}
        <div className="shrink-0 text-right">
          <div className="text-title3 font-bold text-slate-900">{formatINR(quote.amount)}</div>
          {cheapest && <StatusBadge label="Lowest" tone="success" />}
          {quote.status !== QuoteStatus.PENDING && <StatusBadge label={quote.status === QuoteStatus.ACCEPTED ? 'Accepted' : 'Declined'} tone={quote.status === QuoteStatus.ACCEPTED ? 'success' : 'neutral'} />}
        </div>
      </div>
      {quote.message && <div className="mt-3 rounded-2xl bg-slate-100 px-3.5 py-2.5 text-subhead text-slate-700">{quote.message}</div>}
      {quote.status === QuoteStatus.PENDING && onAccept && onReject && (
        <div className="mt-4 grid grid-cols-[1fr_2fr] gap-2">
          <Button size="large" onClick={onReject} loading={acting === 'reject'} disabled={disabled && acting !== 'reject'}>
            Decline
          </Button>
          <Button type="primary" size="large" onClick={onAccept} loading={acting === 'accept'} disabled={disabled && acting !== 'accept'}>
            Hire for {formatINR(quote.amount)}
          </Button>
        </div>
      )}
    </div>
  );
};

export default QuoteCard;
