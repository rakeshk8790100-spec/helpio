import type { ReactNode } from 'react';

interface Props {
  /** Small uppercase header above the group */
  title?: ReactNode;
  /** Right of the header, e.g. "See all" or "Edit" */
  action?: { label: string; onPress: () => void };
  /** Explanation under the group */
  footer?: ReactNode;
  /** Group surface: rows (`list`, default) or free content with padding (`card`) */
  variant?: 'list' | 'card';
  children: ReactNode;
}

/** iOS inset grouped section: a white rounded group of ListRows (or card content) on the grey page background. */
const ListSection = ({ title, action, footer, variant = 'list', children }: Props) => (
  <section className="flex flex-col gap-1.5">
    {(title || action) && (
      <div className="flex min-h-6 items-end justify-between gap-3 px-4">
        {title && <h2 className="text-footnote font-medium tracking-wide text-slate-500 uppercase">{title}</h2>}
        {action && (
          <button type="button" onClick={action.onPress} className="-my-2 py-2 text-subhead text-indigo-600 active:opacity-60">
            {action.label}
          </button>
        )}
      </div>
    )}
    <div className={`overflow-hidden rounded-2xl bg-white ${variant === 'card' ? 'p-4' : ''}`}>{children}</div>
    {footer && <p className="px-4 text-footnote text-slate-500">{footer}</p>}
  </section>
);

export default ListSection;
