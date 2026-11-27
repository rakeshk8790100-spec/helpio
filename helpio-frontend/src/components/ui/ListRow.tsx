import { Check, ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/** Solid colour of the leading icon tile (iOS Settings style: white glyph on a coloured rounded square) */
export type RowTint = 'indigo' | 'violet' | 'sky' | 'emerald' | 'amber' | 'red' | 'slate';

const TINTS: Record<RowTint, string> = {
  indigo: 'bg-indigo-500',
  violet: 'bg-violet-500',
  sky: 'bg-sky-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
  slate: 'bg-slate-400',
};

interface Props {
  Icon?: LucideIcon;
  tint?: RowTint;
  /** Instead of an icon tile, e.g. an avatar */
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Secondary text on the right, before the chevron (e.g. the current setting) */
  value?: ReactNode;
  /** Replaces value and chevron, e.g. a switch or a badge */
  trailing?: ReactNode;
  onClick?: () => void;
  /** Show the chevron (default: when tappable) */
  chevron?: boolean;
  /** A checkmark on the right: the chosen option in a list of choices */
  selected?: boolean;
  destructive?: boolean;
  disabled?: boolean;
}

/**
 * One row of an iOS grouped list: optional icon tile, title and subtitle, a value, a chevron or anything trailing.
 * Rows draw their own hairline separator (inset to the text) except the first, so just stack them in a ListSection.
 */
const ListRow = ({
  Icon,
  tint = 'indigo',
  leading,
  title,
  subtitle,
  value,
  trailing,
  onClick,
  chevron,
  selected,
  destructive = false,
  disabled = false,
}: Props) => {
  const hasLeading = Boolean(Icon || leading);
  const content = (
    <>
      <span
        aria-hidden
        className={`absolute top-0 right-0 h-px bg-slate-200/80 [:first-child>&]:hidden ${hasLeading ? 'left-[3.75rem]' : 'left-4'}`}
      />
      {leading ??
        (Icon && (
          <span className={`flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-lg text-white ${TINTS[destructive ? 'red' : tint]}`}>
            <Icon size={17} strokeWidth={2.2} />
          </span>
        ))}
      <span className="min-w-0 flex-1 py-2.5">
        <span className={`block text-body ${destructive ? 'text-red-600' : 'text-slate-900'}`}>{title}</span>
        {subtitle && <span className="mt-0.5 block text-footnote text-slate-500">{subtitle}</span>}
      </span>
      {trailing ?? (
        <>
          {value !== undefined && value !== null && <span className="max-w-[45%] shrink-0 truncate text-body text-slate-500">{value}</span>}
          {selected && <Check size={20} strokeWidth={2.5} className="shrink-0 text-indigo-600" />}
          {(chevron ?? (Boolean(onClick) && !destructive && selected === undefined)) && (
            <ChevronRight size={18} className="-mr-1 shrink-0 text-slate-300" />
          )}
        </>
      )}
    </>
  );
  const className = `relative flex min-h-11 w-full items-center gap-3.5 px-4 text-left ${disabled ? 'opacity-50' : ''}`;
  return onClick ? (
    <button type="button" onClick={onClick} disabled={disabled} className={`${className} transition-colors active:bg-slate-100`}>
      {content}
    </button>
  ) : (
    <div className={className}>{content}</div>
  );
};

export default ListRow;
