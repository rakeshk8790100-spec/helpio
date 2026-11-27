import type { RouteObject } from 'react-router-dom';
import SuspenseWrapper from '@/components/wrapper/SuspenseWrapper';
import { RouterKeys } from '@/config/router/RouterKeys';
import { CategoryRedirectPage, ProviderProfilePage, ProviderSearchPage } from '@/pages/pros';

/** Search pros and open a category: customers and signed-out visitors (AuthWrapper with guests allowed). */
export const prosSearchRoutes: RouteObject[] = [
  { path: RouterKeys.SEARCH, element: <SuspenseWrapper><ProviderSearchPage /></SuspenseWrapper> },
  { path: RouterKeys.CATEGORY, element: <SuspenseWrapper><CategoryRedirectPage /></SuspenseWrapper> },
];

/** A pro's public profile, for anyone, signed in or not */
export const prosProfileRoutes: RouteObject[] = [
  { path: RouterKeys.PRO_PROFILE, element: <SuspenseWrapper><ProviderProfilePage /></SuspenseWrapper> },
];
