import { Clock, Star, Wrench } from 'lucide-react';
import { createElement } from 'react';
import type { Service } from '@/common/CommonDto';
import { formatDuration, formatINR } from '@/lib/utils';
import { serviceIcon } from './serviceIcons';

interface Props {
  service: Service;
  onBook: () => void;
}

/** A popular service in a carousel (HScroll): the whole card is the button. */
const ServiceCard = ({ service, onBook }: Props) => (
    <button
      type="button"
      onClick={onBook}
      className="flex w-44 shrink-0 snap-start flex-col rounded-3xl bg-white p-3 text-left active:bg-slate-50"
    >
      <div className="flex h-20 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
        {createElement(serviceIcon(service.name, Wrench), { size: 30, strokeWidth: 1.6 })}
      </div>
      <div className="mt-2.5 line-clamp-2 text-subhead leading-snug font-semibold text-slate-900">{service.name}</div>
      <div className="mt-1 flex items-center gap-2.5 text-caption text-slate-500">
        <span className="flex items-center gap-0.5">
          <Star size={12} className="fill-amber-400 text-amber-400" />
          {service.rating} ({service.reviews})
        </span>
        <span className="flex items-center gap-0.5">
          <Clock size={12} />
          {formatDuration(service.durationMins)}
        </span>
      </div>
      <div className="mt-auto flex items-center justify-between pt-3">
        <span className="text-footnote text-slate-500">
          from <b className="text-subhead text-slate-900">{formatINR(service.fromPrice)}</b>
        </span>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-footnote font-semibold text-indigo-700">Book</span>
      </div>
    </button>
);

export default ServiceCard;
