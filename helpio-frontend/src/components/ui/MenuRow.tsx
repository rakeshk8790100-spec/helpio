import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import ListRow from './ListRow';

interface Props {
  Icon: LucideIcon;
  label: string;
  /** Second line, e.g. the current value */
  hint?: string;
  onClick?: () => void;
  /** Replaces the chevron, e.g. a badge */
  trailing?: ReactNode;
  tone?: 'default' | 'danger';
  disabled?: boolean;
}

/** A settings row (kept for existing screens): a ListRow with an icon tile. New code uses ListRow directly. */
const MenuRow = ({ Icon, label, hint, onClick, trailing, tone = 'default', disabled = false }: Props) => (
  <ListRow
    Icon={Icon}
    title={label}
    subtitle={hint}
    onClick={onClick}
    trailing={trailing}
    destructive={tone === 'danger'}
    disabled={disabled}
  />
);

export default MenuRow;
