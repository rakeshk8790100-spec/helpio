import { CircleX, Search } from 'lucide-react';

interface Props {
  value?: string;
  onChange?: (value: string) => void;
  placeholder: string;
  ariaLabel?: string;
  autoFocus?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  /** Enter pressed */
  onSubmit?: () => void;
  /** A tappable field that opens another screen (no typing here) */
  onPress?: () => void;
}

const SHELL = 'flex h-11 w-full items-center gap-2 rounded-xl bg-slate-200/60 px-3 text-left';

/**
 * iOS search field: filled, no border, 16px text (so iPhones don't zoom), clear button while typing.
 * With `onPress` it's a button that only looks like a field (e.g. home → Search).
 */
const SearchField = ({ value = '', onChange, placeholder, ariaLabel, autoFocus, onFocus, onBlur, onSubmit, onPress }: Props) => {
  if (onPress) {
    return (
      <button type="button" onClick={onPress} className={`${SHELL} active:bg-slate-200`}>
        <Search size={18} className="shrink-0 text-slate-400" />
        <span className="truncate text-body text-slate-400">{placeholder}</span>
      </button>
    );
  }
  return (
    <label className={`${SHELL} focus-within:bg-slate-200/80`}>
      <Search size={18} className="shrink-0 text-slate-400" />
      <input
        type="search"
        enterKeyHint="search"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onSubmit?.();
        }}
        autoFocus={autoFocus}
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        className="h-full min-w-0 flex-1 bg-transparent text-body text-slate-900 outline-none placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange?.('')}
          className="-mr-2 flex h-9 w-9 shrink-0 items-center justify-center text-slate-400 active:opacity-60"
        >
          <CircleX size={18} className="fill-slate-400 text-white" />
        </button>
      )}
    </label>
  );
};

export default SearchField;
