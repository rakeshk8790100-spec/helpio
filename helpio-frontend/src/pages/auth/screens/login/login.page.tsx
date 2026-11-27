import { Navigate, useSearchParams } from 'react-router-dom';
import { CompleteProfileLayout, LoginLayout } from '@/clients';
import type { AuthUser } from '@/common/CommonDto';
import { UserRole } from '@/common/CommonEnum';
import SuspenseWrapper from '@/components/wrapper/SuspenseWrapper';
import { RouterKeys } from '@/config/router/RouterKeys';
import { useCompleteProfile } from '@/hooks/useCompleteProfile';
import { useLogin } from '@/hooks/useLogin';
import { hasPendingGuestJob } from '@/lib/guestJobDraft';
import { homePath, needsProfile, safeNext } from '@/pages/auth/authRedirect';
import { useAppSelector } from '@/redux';
import { selectCurrentUser } from '@/redux/authSlice';

const SignIn = () => <SuspenseWrapper><LoginLayout {...useLogin(UserRole.CUSTOMER)} /></SuspenseWrapper>;
const CompleteProfile = ({ user }: { user: AuthUser }) => <SuspenseWrapper><CompleteProfileLayout {...useCompleteProfile(user)} /></SuspenseWrapper>;

/** /login: customer log-in, finish a missing profile, then continue to `next` or the user's starting point. */
const LoginPage = () => {
  const user = useAppSelector(selectCurrentUser);
  const [params] = useSearchParams();

  if (!user) return <SignIn />;
  if (needsProfile(user)) return <CompleteProfile user={user} />;
  // A customer's job typed before logging in (e.g. via the password page) is waiting to be posted
  const pendingJob = user.role === UserRole.CUSTOMER && hasPendingGuestJob() ? RouterKeys.POST_JOB : null;
  return <Navigate to={safeNext(params.get('next')) ?? pendingJob ?? homePath(user)} replace />;
};

export default LoginPage;
