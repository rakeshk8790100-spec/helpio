import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { AuthUser } from '@/common/CommonDto';

/* The app shell (top bar, page, bottom tabs) for customers, providers and visitors. */

export interface MainTab {
  label: string;
  path: string;
  Icon: LucideIcon;
  active: boolean;
  onSelect: () => void;
}

/** The top bar: the logo on main screens, or back + title on detail screens */
export type MainNav =
  | { mode: 'root' }
  | {
      mode: 'detail';
      title: string;
      onBack: () => void;
      action: { label: string; onPress: () => void; loading: boolean; disabled: boolean } | null;
    };

export interface MainLayoutProps {
  nav: MainNav;
  onHome: () => void;
  /** Signed in: the bell and the avatar (opens Profile); otherwise "Log in" (hidden on auth screens) */
  user: AuthUser | null;
  bell: ReactNode;
  onProfile: () => void;
  onLogin: (() => void) | null;
  /** Popups opened over any page: log-in, favourite services */
  overlays: ReactNode;
  /** The current page */
  content: ReactNode;
  /** Hidden on log-in pages and full-screen tasks (chat, posting a job) */
  tabs: MainTab[] | null;
  /** The scrolling area's id, so the page can return to the top on navigation */
  scrollId: string;
}
