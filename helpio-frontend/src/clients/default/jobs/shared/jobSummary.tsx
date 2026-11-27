import { ArrowLeft } from 'lucide-react';
import { ListSection, StatusBadge } from '@/components/ui';
import type { JobSummary } from '@/pages/jobs/types/jobs.dto';

interface Props {
  summary: JobSummary;
  /** Inline back link (screens without the top-bar back) */
  onBack?: () => void;
  backLabel?: string;
  /** `head`: status, title, facts · `details`: description and photos · `all` (default): both */
  part?: 'all' | 'head' | 'details';
}

/** Job header shared by the customer's job hub and the provider's job page: status, title, facts, notes, photos. */
const JobSummaryBlock = ({ summary, onBack, backLabel, part = 'all' }: Props) => {
  const head = part !== 'details';
  const details = part !== 'head' && (summary.description || summary.photos.length > 0);
  return (
    <div className="flex flex-col gap-4">
      {head && onBack && (
        <button type="button" onClick={onBack} className="-my-2 flex items-center gap-1 self-start py-2 text-subhead font-medium text-indigo-600 active:opacity-60">
          <ArrowLeft size={16} />
          {backLabel}
        </button>
      )}
      {head && (
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <StatusBadge label={summary.badge.label} tone={summary.badge.tone} />
            {summary.isEmergency && <StatusBadge label="Urgent" tone="error" />}
            {summary.edited && <StatusBadge label="Edited" tone="neutral" />}
          </div>
          <h1 className="mt-2 text-title2 text-slate-900">{summary.title}</h1>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {summary.facts.map((fact) => (
              <span key={fact} className="rounded-full bg-white px-3 py-1.5 text-footnote text-slate-700">
                {fact}
              </span>
            ))}
          </div>
        </div>
      )}
      {details && (
        <ListSection title={part === 'details' ? 'Job details' : undefined} variant="card">
          {summary.description && <div className="whitespace-pre-line text-body text-slate-700">{summary.description}</div>}
          {summary.photos.length > 0 && (
            <div className={`grid grid-cols-3 gap-2 ${summary.description ? 'mt-4' : ''}`}>
              {summary.photos.map((photo) =>
                photo.contentType.startsWith('video/') ? (
                  <video key={photo.id} src={photo.url} controls className="aspect-square w-full rounded-xl bg-slate-900 object-cover" />
                ) : (
                  <a key={photo.id} href={photo.url} target="_blank" rel="noreferrer" className="block active:opacity-80">
                    <img src={photo.url} alt="Job photo" className="aspect-square w-full rounded-xl object-cover" />
                  </a>
                ),
              )}
            </div>
          )}
        </ListSection>
      )}
    </div>
  );
};

export default JobSummaryBlock;
