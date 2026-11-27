import type { RouteObject } from 'react-router-dom';
import SuspenseWrapper from '@/components/wrapper/SuspenseWrapper';
import { RouterKeys } from '@/config/router/RouterKeys';
import { AllServicesPage } from '@/pages/catalog';

/** Every service, by category: customers and signed-out visitors (AuthWrapper with guests allowed). */
export const catalogRoutes: RouteObject[] = [
  { path: RouterKeys.SERVICES, element: <SuspenseWrapper><AllServicesPage /></SuspenseWrapper> },
];
