import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { UserRole } from '@/common/CommonEnum';
import { RouterKeys, withQuery } from '@/config/router/RouterKeys';
import { loginPathFor, signUpRedirect } from '@/pages/auth/authRedirect';
import { useAppSelector } from '@/redux';
import { selectCurrentUser } from '@/redux/authSlice';
import { selectLoginPrompt } from '@/redux/loginPromptSlice';

/**
 * Layout route for signed-in screens: asks for login (customer or provider page, by `roles`), finishes
 * any pending sign-up step first, then checks the role. Real authorization happens on the backend.
 * `allowGuests`: signed-out visitors see the screen too (browse and fill in first, log in only to act).
 */
const AuthWrapper = ({ roles, allowGuests = false }: { roles?: UserRole[]; allowGuests?: boolean }) => {
  const user = useAppSelector(selectCurrentUser);
  const { pathname, search } = useLocation();
  const prompt = useAppSelector(selectLoginPrompt);

  if (!user && allowGuests) return <Outlet />;
  // Just signed in from the log-in popup, which asks for a missing name or mobile itself: keep the page underneath
  if (user && allowGuests && prompt.open) return <Outlet />;
  if (!user) return <Navigate to={withQuery(loginPathFor(roles), { next: pathname + search })} replace />;
  const redirect = signUpRedirect(user, pathname);
  if (redirect) return <Navigate to={redirect} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={RouterKeys.HOME} replace />;
  return <Outlet />;
};

export default AuthWrapper;
