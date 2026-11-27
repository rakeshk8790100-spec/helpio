import type { LucideIcon } from 'lucide-react';

interface Props {
  Icon: LucideIcon;
  label: string;
  onClick?: () => void;
}

/** Square icon + caption, used in grids (categories, shortcuts). White tile on the grey page. */
const IconTile = ({ Icon, label, onClick }: Props) => (
  <button type="button" onClick={onClick} className="flex flex-col items-center gap-1.5 active:opacity-60">
    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-indigo-600">
      <Icon size={24} />
    </span>
    <span className="line-clamp-2 text-center text-caption font-medium text-slate-700">{label}</span>
  </button>
);

export default IconTile;
