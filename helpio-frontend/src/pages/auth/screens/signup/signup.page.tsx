import { Navigate, useSearchParams, useNavigate } from 'react-router-dom';
import { SignupLayout } from '@/clients';
import SuspenseWrapper from '@/components/wrapper/SuspenseWrapper';
import { RouterKeys, withQuery } from '@/config/router/RouterKeys';
import { useCustomerSignup } from '@/hooks/useCustomerSignup';
import { hasPendingGuestJob } from '@/lib/guestJobDraft';
import { homePath, needsProfile, safeNext } from '@/pages/auth/authRedirect';
import type { SignupLayoutProps } from '@/pages/auth/types/auth.dto';
import { useAppSelector } from '@/redux';
import { selectCurrentUser } from '@/redux/authSlice';

/** /signup behaviour: customer details + password, then the emailed code (keeps `?next=`). */
const useSignup = (): SignupLayoutProps => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  return useCustomerSignup({
    onLogin: () => navigate(next ? withQuery(RouterKeys.LOGIN, { next }) : RouterKeys.LOGIN),
    onSwitchAudience: () => navigate(RouterKeys.PRO_SIGNUP),
    onHome: () => navigate(RouterKeys.HOME),
  });
};

const SignUp = () => <SuspenseWrapper><SignupLayout {...useSignup()} /></SuspenseWrapper>;

/** /signup: customer sign-up, then continue to `next`. Google users missing a mobile number finish on /login. */
const SignupPage = () => {
  const user = useAppSelector(selectCurrentUser);
  const [params] = useSearchParams();

  if (!user) return <SignUp />;
  const next = safeNext(params.get('next'));
  if (needsProfile(user)) return <Navigate to={next ? withQuery(RouterKeys.LOGIN, { next }) : RouterKeys.LOGIN} replace />;
  // A job typed before signing up (e.g. via the password page) is waiting to be posted
  return <Navigate to={next ?? (hasPendingGuestJob() ? RouterKeys.POST_JOB : homePath(user))} replace />;
};

export default SignupPage;
