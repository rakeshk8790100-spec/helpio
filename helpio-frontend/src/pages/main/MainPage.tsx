import { BriefcaseBusiness, ClipboardList, Home, PlusCircle, Search, UserRound, Wallet } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useGetMeQuery } from '@/common/CommonApi';
import { LoginReason, UserRole } from '@/common/CommonEnum';
import { NotificationBell } from '@/components/common';
import { RouterKeys } from '@/config/router/RouterKeys';
import { LoginModalPage } from '@/pages/auth';
import { FavoritesPage } from '@/pages/customer';
import { useAppDispatch, useAppSelector } from '@/redux';
import {
  favoritesEditorClosed,
  favoritesPromptDismissed,
  selectCurrentUser,
  selectFavoritesEditorOpen,
  selectFavoritesPromptPending,
  selectToken,
} from '@/redux/authSlice';
import { loginPromptOpened, selectLoginPrompt } from '@/redux/loginPromptSlice';
import MainLayout from '@client/main/mainLayout';
import { useNotifications } from './main.notifications';
import { ScreenContext } from './screen.context';
import type { ScreenOptions } from './screen.context';
import type { MainNav } from './types/main.dto';

const SCROLL_ID = 'app-scroll';

/** The parts of a screen's options that change what the shell draws (the action handler is kept aside) */
interface ScreenState {
  title: string;
  /** 'handler': the screen's own back (kept aside with the action) */
  back: boolean | string | 'handler';
  hideTabs: boolean;
  action: { label: string; loading: boolean; disabled: boolean } | null;
}

const toState = (o: ScreenOptions): ScreenState => ({
  title: o.title ?? '',
  back: typeof o.back === 'function' ? 'handler' : (o.back ?? false),
  hideTabs: o.hideTabs ?? false,
  action: o.action ? { label: o.action.label, loading: Boolean(o.action.loading), disabled: Boolean(o.action.disabled) } : null,
});

const sameState = (a: ScreenState | null, b: ScreenState | null) => JSON.stringify(a) === JSON.stringify(b);

/** Customers book and track jobs; providers find work and get paid. */
const CUSTOMER_TABS: { label: string; path: string; Icon: typeof Home }[] = [
  { label: 'Home', path: RouterKeys.HOME, Icon: Home },
  { label: 'Search', path: RouterKeys.SEARCH, Icon: Search },
  { label: 'Post', path: RouterKeys.POST_JOB, Icon: PlusCircle },
  { label: 'My jobs', path: RouterKeys.JOBS, Icon: ClipboardList },
  { label: 'Profile', path: RouterKeys.PROFILE, Icon: UserRound },
];
/** Signed-out visitors: every tab opens without logging in; it's asked for only when an action needs an
 * account (posting a job) */
const GUEST_TABS: typeof CUSTOMER_TABS = [
  { label: 'Home', path: RouterKeys.HOME, Icon: Home },
  { label: 'Search', path: RouterKeys.SEARCH, Icon: Search },
  { label: 'Post', path: RouterKeys.POST_JOB, Icon: PlusCircle },
];
const PROVIDER_TABS: typeof CUSTOMER_TABS = [
  { label: 'Home', path: RouterKeys.HOME, Icon: Home },
  { label: 'Jobs', path: RouterKeys.PRO_JOBS, Icon: BriefcaseBusiness },
  { label: 'Earnings', path: RouterKeys.PRO_EARNINGS, Icon: Wallet },
  { label: 'Profile', path: RouterKeys.PROFILE, Icon: UserRound },
];

/** Log-in, sign-up and password pages: no "Log in" button and no bottom tabs */
const AUTH_SCREENS: string[] = [
  RouterKeys.LOGIN, RouterKeys.SIGNUP, RouterKeys.FORGOT_PASSWORD,
  RouterKeys.PRO_LOGIN, RouterKeys.PRO_SIGNUP, RouterKeys.PRO_FORGOT_PASSWORD,
];

/** Mounted only when signed in, so the unread count is polled only then */
const HeaderBell = () => <NotificationBell {...useNotifications()} />;

/** The app shell for every customer, provider and visitor screen. */
const MainPage = () => {
  const user = useAppSelector(selectCurrentUser);
  const token = useAppSelector(selectToken);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const dispatch = useAppDispatch();
  // What the current screen asked for (useScreen): title, back, tabs, a top-bar action
  const [screen, setScreenState] = useState<ScreenState | null>(null);
  const screenAction = useRef<(() => void) | undefined>(undefined);
  const screenBack = useRef<(() => void) | undefined>(undefined);
  const setScreen = useCallback((options: ScreenOptions | null) => {
    screenAction.current = options?.action?.onPress;
    screenBack.current = typeof options?.back === 'function' ? options.back : undefined;
    const next = options && toState(options);
    setScreenState((prev) => (sameState(prev, next) ? prev : next));
  }, []);
  // A new page starts at its top, like a pushed iOS screen
  useEffect(() => {
    document.getElementById(SCROLL_ID)?.scrollTo({ top: 0 });
  }, [pathname]);
  const loginPrompt = useAppSelector(selectLoginPrompt);
  const favoritesPending = useAppSelector(selectFavoritesPromptPending);
  const favoritesEditing = useAppSelector(selectFavoritesEditorOpen);
  // Customers: edit from the profile or home, or the popup once after each sign-in while it's still open
  const favoritesMode =
    user?.role !== UserRole.CUSTOMER
      ? null
      : favoritesEditing
        ? 'edit'
        : favoritesPending && user.favoritesPromptOpen
          ? 'add'
          : null;
  // Refresh the stored user (and validate the token) once per visit
  useGetMeQuery(undefined, { skip: !token });

  const onAuthScreen = AUTH_SCREENS.includes(pathname);
  const tabs = !user ? GUEST_TABS : user.role === UserRole.PROVIDER ? PROVIDER_TABS : CUSTOMER_TABS;
  // The most specific tab for this page lights up: "/jobs/new" is Post, "/jobs/42" is My jobs
  const activePath = tabs
    .map((tab) => tab.path)
    .filter((path) => (path === RouterKeys.HOME ? pathname === path : pathname === path || pathname.startsWith(`${path}/`)))
    .sort((a, b) => b.length - a.length)[0];

  const back = screen?.back;
  const nav: MainNav = back
    ? {
        mode: 'detail',
        title: screen.title,
        // Back where they came from; straight to the given page (or home) when opened directly
        onBack: () => {
          const canGoBack = ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0;
          if (back === 'handler') screenBack.current?.();
          else if (typeof back === 'string') void navigate(back);
          else if (canGoBack) void navigate(-1);
          else void navigate(RouterKeys.HOME);
        },
        action: screen.action && { ...screen.action, onPress: () => screenAction.current?.() },
      }
    : { mode: 'root' };

  return (
    <ScreenContext.Provider value={setScreen}>
    <MainLayout
      nav={nav}
      scrollId={SCROLL_ID}
      onHome={() => navigate(RouterKeys.HOME)}
      user={user}
      bell={user ? <HeaderBell /> : null}
      onProfile={() => navigate(RouterKeys.PROFILE)}
      onLogin={onAuthScreen ? null : () => dispatch(loginPromptOpened(LoginReason.HEADER))}
      overlays={
        <>
          {loginPrompt.open && loginPrompt.reason && <LoginModalPage reason={loginPrompt.reason} />}
          {user && favoritesMode && (
            <FavoritesPage
              key={favoritesMode}
              user={user}
              mode={favoritesMode}
              onDone={() => dispatch(favoritesMode === 'edit' ? favoritesEditorClosed() : favoritesPromptDismissed())}
            />
          )}
        </>
      }
      content={<Outlet />}
      tabs={
        onAuthScreen || screen?.hideTabs
          ? null
          : tabs.map((tab) => ({
              ...tab,
              active: tab.path === activePath,
              onSelect: () => navigate(tab.path),
            }))
      }
    />
    </ScreenContext.Provider>
  );
};

export default MainPage;
