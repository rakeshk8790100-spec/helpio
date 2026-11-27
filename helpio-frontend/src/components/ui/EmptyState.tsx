import type { LucideIcon } from 'lucide-react';

interface Props {
  Icon: LucideIcon;
  text: string;
  /** Bold line above the text */
  title?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Empty section: a muted icon, one helpful line and an optional tinted action. */
const EmptyState = ({ Icon, title, text, actionLabel, onAction }: Props) => (
  <div className="flex flex-col items-center gap-2 rounded-2xl bg-white px-6 py-8 text-center">
    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
      <Icon size={26} />
    </span>
    {title && <span className="mt-1 text-headline text-slate-900">{title}</span>}
    <span className="text-subhead text-slate-500">{text}</span>
    {actionLabel && (
      <button
        type="button"
        onClick={onAction}
        className="mt-2 flex h-10 items-center rounded-full bg-indigo-50 px-5 text-subhead font-semibold text-indigo-700 active:bg-indigo-100"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
