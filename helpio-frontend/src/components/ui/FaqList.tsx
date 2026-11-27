import { ChevronDown } from 'lucide-react';

export interface FaqListItem {
  q: string;
  a: string;
}

/** Accordion of questions built on native <details>, so it is keyboard and screen-reader friendly. */
const FaqList = ({ items }: { items: FaqListItem[] }) => (
  <div className="divide-y divide-slate-200/70 overflow-hidden rounded-2xl bg-white">
    {items.map(({ q, a }) => (
      <details key={q} className="group px-4">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-3 text-body text-slate-900 [&::-webkit-details-marker]:hidden">
          {q}
          <ChevronDown size={18} className="shrink-0 text-slate-300 transition group-open:rotate-180" />
        </summary>
        <div className="pb-3 text-subhead text-slate-500">{a}</div>
      </details>
    ))}
  </div>
);

export default FaqList;
