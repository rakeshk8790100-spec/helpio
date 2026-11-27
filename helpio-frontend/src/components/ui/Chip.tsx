import type { ReactNode } from 'react';

const TONES = {
  light: {
    active: 'bg-indigo-600 text-white',
    idle: 'bg-slate-200/60 text-slate-800 active:bg-slate-200',
  },
  dark: {
    active: 'bg-white text-slate-900',
    idle: 'bg-white/15 text-white active:bg-white/25',
  },
};

interface Props {
  active?: boolean;
  onClick?: () => void;
  icon?: ReactNode;
  /** `dark` for use on slate-900 / gradient surfaces */
  tone?: keyof typeof TONES;
  /** Shown but not changeable, e.g. a choice already saved */
  disabled?: boolean;
  children: ReactNode;
}

/** iOS capsule used for filters (toggle with `active`) and quick picks: filled, no border, 36px tall. */
const Chip = ({ active = false, onClick, icon, tone = 'light', disabled = false, children }: Props) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-pressed={onClick ? active : undefined}
    className={`flex h-9 shrink-0 snap-start items-center gap-1.5 rounded-full px-3.5 text-subhead font-medium whitespace-nowrap transition-colors disabled:opacity-50 ${
      active ? TONES[tone].active : TONES[tone].idle
    }`}
  >
    {icon}
    {children}
  </button>
);

export default Chip;
