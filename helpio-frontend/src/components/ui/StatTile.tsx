import type { ReactNode } from 'react';

interface Props {
  label: string;
  value: ReactNode;
  /** `glass` sits on gradient cards, `plain` on white surfaces */
  variant?: 'glass' | 'plain';
}

/** Small labelled metric tile. */
const StatTile = ({ label, value, variant = 'plain' }: Props) => (
  <div className={`rounded-2xl py-2.5 text-center ${variant === 'glass' ? 'bg-white/15' : 'bg-white'}`}>
    <div className={`text-headline ${variant === 'glass' ? 'text-white' : 'text-slate-900'}`}>{value}</div>
    <div className={`text-caption ${variant === 'glass' ? 'text-white/75' : 'text-slate-500'}`}>{label}</div>
  </div>
);

export default StatTile;
