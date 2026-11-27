import { CircleAlert, CircleCheck, History, Info, Send, ShieldCheck, Sparkles, TriangleAlert } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export type NoticeTone = 'info' | 'success' | 'warning' | 'danger' | 'ai' | 'brand' | 'kept' | 'safe';

const TONES: Record<NoticeTone, { box: string; icon: string; action: string; Icon: LucideIcon }> = {
  info: { box: 'bg-sky-50 text-sky-900', icon: 'text-sky-600', action: 'text-sky-700', Icon: Info },
  success: { box: 'bg-emerald-50 text-emerald-900', icon: 'text-emerald-600', action: 'text-emerald-700', Icon: CircleCheck },
  warning: { box: 'bg-amber-50 text-amber-900', icon: 'text-amber-600', action: 'text-amber-700', Icon: TriangleAlert },
  danger: { box: 'bg-red-50 text-red-900', icon: 'text-red-600', action: 'text-red-700', Icon: CircleAlert },
  ai: { box: 'bg-violet-50 text-violet-900', icon: 'text-violet-600', action: 'text-violet-700', Icon: Sparkles },
  brand: { box: 'bg-indigo-50 text-indigo-900', icon: 'text-indigo-600', action: 'text-indigo-700', Icon: Send },
  kept: { box: 'bg-emerald-50 text-emerald-900', icon: 'text-emerald-600', action: 'text-emerald-700', Icon: History },
  safe: { box: 'bg-slate-200/60 text-slate-700', icon: 'text-slate-500', action: 'text-indigo-600', Icon: ShieldCheck },
};

interface Props {
  tone?: NoticeTone;
  /** Overrides the tone's icon */
  Icon?: LucideIcon;
  title?: ReactNode;
  children?: ReactNode;
  action?: { label: string; onPress: () => void };
}

/** A short inline message (status, hint, AI note, warning) with an optional text action. Tone is never the only signal. */
const Notice = ({ tone = 'info', Icon, title, children, action }: Props) => {
  const t = TONES[tone];
  const Glyph = Icon ?? t.Icon;
  return (
    <div role="status" className={`flex items-start gap-3 rounded-2xl px-4 py-3 ${t.box}`}>
      <Glyph size={18} className={`mt-0.5 shrink-0 ${t.icon}`} />
      <div className="min-w-0 flex-1 text-subhead">
        {title && <div className="font-semibold">{title}</div>}
        {children}
      </div>
      {action && (
        <button type="button" onClick={action.onPress} className={`-my-2 shrink-0 py-2 text-subhead font-semibold active:opacity-60 ${t.action}`}>
          {action.label}
        </button>
      )}
    </div>
  );
};

export default Notice;
