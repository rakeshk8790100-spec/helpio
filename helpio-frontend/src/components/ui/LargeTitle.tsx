import type { ReactNode } from 'react';

interface Props {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Small tinted line above the title, e.g. "For professionals" */
  eyebrow?: ReactNode;
  /** Right side, e.g. a "+" button */
  trailing?: ReactNode;
}

/** The page title of a screen (iOS large title). One per screen, always the h1. */
const LargeTitle = ({ title, subtitle, eyebrow, trailing }: Props) => (
  <header className="flex items-end justify-between gap-3">
    <div className="min-w-0">
      {eyebrow && <div className="text-footnote font-semibold text-indigo-600">{eyebrow}</div>}
      <h1 className="text-largetitle text-slate-900">{title}</h1>
      {subtitle && <p className="mt-1 text-subhead text-slate-500">{subtitle}</p>}
    </div>
    {trailing && <div className="shrink-0 pb-1">{trailing}</div>}
  </header>
);

export default LargeTitle;
