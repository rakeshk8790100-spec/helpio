import { Plus, Search, Star } from 'lucide-react';
import type { Service } from '@/common/CommonDto';
import { formatINR } from '@/lib/utils';

interface Props {
  value: string;
  onChange: (value: string) => void;
  /** The term results belong to; dropdown shows when it is set */
  term: string;
  results: Service[];
  loading: boolean;
  onSelect: (service: Service) => void;
  onPostCustom: (term: string) => void;
  placeholder?: string;
}

/** Sticky service search with suggestions and a "post a custom job" fallback. */
const SearchBox = ({
  value,
  onChange,
  term,
  results,
  loading,
  onSelect,
  onPostCustom,
  placeholder = 'What do you need help with?',
}: Props) => (
  <div className="sticky -top-5 z-20 -mx-5 -mt-4 bg-slate-100/95 px-5 py-2 backdrop-blur-xl">
    <label className="flex h-11 items-center gap-2 rounded-xl bg-slate-200/60 px-3 focus-within:bg-slate-200/80">
      <Search size={18} className="text-slate-400" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        type="search"
        enterKeyHint="search"
        className="h-full min-w-0 flex-1 bg-transparent text-body text-slate-900 outline-none placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
      />
    </label>

    {term && (
      <div className="absolute inset-x-5 top-full mt-1 overflow-hidden rounded-2xl bg-white shadow-[0_12px_32px_rgba(15,23,42,0.14)]">
        {loading ? (
          <div className="px-4 py-3 text-footnote text-slate-400">Searching…</div>
        ) : (
          <>
            {results.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelect(s)}
                className="flex min-h-11 w-full items-center justify-between gap-3 border-b border-slate-200/70 px-4 py-2.5 text-left active:bg-slate-100"
              >
                <span className="text-body text-slate-900">{s.name}</span>
                <span className="flex items-center gap-1 text-footnote text-slate-500">
                  <Star size={12} className="fill-amber-400 text-amber-400" />
                  {s.rating} · from {formatINR(s.fromPrice)}
                </span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => onPostCustom(term)}
              className="flex min-h-11 w-full items-center gap-2 px-4 py-2.5 text-left text-body font-medium text-indigo-600 active:bg-slate-100"
            >
              <Plus size={16} />
              {results.length === 0 ? `Can't find "${term}"? Post a custom job` : `Post a custom job for "${term}"`}
            </button>
          </>
        )}
      </div>
    )}
  </div>
);

export default SearchBox;
