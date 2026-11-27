import { ChevronRight, ShieldAlert } from 'lucide-react';
import ProgressBar from '@/components/ui/ProgressBar';

interface Props {
  /** e.g. "Active job" */
  eyebrow: string;
  title: string;
  statusLabel: string;
  /** Approved work, 0–100 */
  progressPct: number;
  /** What happens next, in plain words */
  nextStep: string;
  actionLabel: string;
  onAction: () => void;
  onSafety: () => void;
}

/** The job in progress (the screen's one gradient card, like an iOS Live Activity). Always offers Safety. */
const ActiveJobCard = ({ eyebrow, title, statusLabel, progressPct, nextStep, actionLabel, onAction, onSafety }: Props) => (
  <section className="rounded-3xl bg-linear-to-br from-indigo-500 to-violet-500 p-5 text-white">
    <div className="flex items-center justify-between gap-2">
      <span className="text-footnote font-semibold text-white/75">{eyebrow}</span>
      <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-caption font-semibold">{statusLabel}</span>
    </div>
    <div className="mt-1 text-title3 leading-tight">{title}</div>
    <div className="mt-4 flex items-center gap-3">
      <ProgressBar value={progressPct} label="Approved work" variant="glass" />
      <span className="text-subhead font-semibold">{progressPct}%</span>
    </div>
    <div className="mt-2 text-subhead text-white/85">{nextStep}</div>
    <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
      <button
        type="button"
        onClick={onAction}
        className="flex h-11 items-center justify-center gap-0.5 rounded-xl bg-white text-body font-semibold text-indigo-700 active:opacity-80"
      >
        {actionLabel}
        <ChevronRight size={18} />
      </button>
      <button
        type="button"
        onClick={onSafety}
        aria-label="Safety: call emergency services"
        className="flex h-11 items-center gap-1.5 rounded-xl bg-white/20 px-4 text-body font-semibold text-white active:opacity-70"
      >
        <ShieldAlert size={18} />
        Safety
      </button>
    </div>
  </section>
);

export default ActiveJobCard;
