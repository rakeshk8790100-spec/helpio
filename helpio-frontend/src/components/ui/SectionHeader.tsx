import { ChevronRight } from 'lucide-react';

interface Props {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** A content section's title (iOS "Browse"-style, bold) with an optional "See all". */
const SectionHeader = ({ title, actionLabel, onAction }: Props) => (
  <div className="mb-2 flex items-center justify-between gap-3">
    <h2 className="text-title2 text-slate-900">{title}</h2>
    {actionLabel && (
      <button
        type="button"
        onClick={onAction}
        className="-my-2 -mr-1 flex items-center py-2 pr-1 text-subhead text-indigo-600 active:opacity-60"
      >
        {actionLabel}
        <ChevronRight size={16} />
      </button>
    )}
  </div>
);

export default SectionHeader;
