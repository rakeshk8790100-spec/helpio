import { CircleAlert } from 'lucide-react';

interface Props {
  message: string;
  onRetry?: () => void;
}

/** Inline error notice with an optional retry. */
const AlertBanner = ({ message, onRetry }: Props) => (
  <div role="alert" className="flex items-center gap-3 rounded-2xl bg-red-50 px-4 py-3 text-subhead text-red-800">
    <CircleAlert size={18} className="shrink-0 text-red-600" />
    <span className="flex-1">{message}</span>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="flex h-9 shrink-0 items-center rounded-full bg-white px-4 font-semibold text-red-700 active:bg-red-100"
      >
        Retry
      </button>
    )}
  </div>
);

export default AlertBanner;
