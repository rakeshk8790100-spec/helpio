import { Dropdown } from 'antd';
import { LogOut } from 'lucide-react';
import type { AuthUser } from '@/common/CommonDto';
import { ROLE_LABEL } from '@/common/CommonLabels';
import Avatar from '@/components/ui/Avatar';

interface Props {
  user: AuthUser;
  onLogout: () => void;
}

/** Signed-in header control: avatar with account details and Log out. */
const UserMenu = ({ user, onLogout }: Props) => {
  const displayName = user.name ?? user.email;
  return (
    <Dropdown
      trigger={['click']}
      placement="bottomRight"
      menu={{
        items: [
          {
            key: 'who',
            disabled: true,
            label: (
              <div className="py-1">
                <div className="text-subhead font-semibold text-slate-900">{displayName}</div>
                <div className="text-footnote text-slate-500">
                  {user.email} · {ROLE_LABEL[user.role]}
                </div>
              </div>
            ),
          },
          { type: 'divider' },
          { key: 'logout', icon: <LogOut size={14} />, label: 'Log out', danger: true, onClick: onLogout },
        ],
      }}
    >
      <button type="button" aria-label={`Account menu for ${displayName}`} className="rounded-full active:opacity-60">
        <Avatar name={displayName} src={user.avatarUrl} size="sm" />
      </button>
    </Dropdown>
  );
};

export default UserMenu;
