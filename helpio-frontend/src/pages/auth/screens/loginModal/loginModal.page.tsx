import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoginModalLayout } from '@/clients';
import { LoginReason, UserRole } from '@/common/CommonEnum';
import type { SelfServiceRole } from '@/common/CommonEnum';
import SuspenseWrapper from '@/components/wrapper/SuspenseWrapper';
import { RouterKeys } from '@/config/router/RouterKeys';
import { useCompleteProfile } from '@/hooks/useCompleteProfile';
import { useCustomerSignup } from '@/hooks/useCustomerSignup';
import { useLogin } from '@/hooks/useLogin';
import { needsProfile, pendingOnboardingPath } from '@/pages/auth/authRedirect';
import type { LoginModalLayoutProps } from '@/pages/auth/types/auth.dto';
import { useAppDispatch, useAppSelector } from '@/redux';
import { favoritesPromptDismissed, selectCurrentUser } from '@/redux/authSlice';
import { loginPromptClosed, loginPromptCompleted } from '@/redux/loginPromptSlice';

/** What a guest was doing when an account was needed: said above the form so they know nothing is lost */
const REASONS: Record<Exclude<LoginReason, typeof LoginReason.HEADER>, { title: string; text: string }> = {
  [LoginReason.POST_JOB]: {
    title: 'Your job is ready to post',
    text: "Log in or create an account to post it. We've kept everything you entered.",
  },
  [LoginReason.SEND_JOB]: {
    title: 'Log in to send one of your jobs',
    text: 'Pick a job you already posted and send it to this pro.',
  },
};

/**
 * The log-in popup. From the header: choose customer or professional, then log in. From a guest action (posting a
 * job…): straight to customer log-in, with sign-up and a missing name/mobile done in place, so the page underneath,
 * and everything typed on it, stays put. It ends by telling whoever asked (`useRequireLogin`).
 */
const useLoginModal = (reason: LoginReason): LoginModalLayoutProps => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const fromHeader = reason === LoginReason.HEADER;
  const [role, setRole] = useState<SelfServiceRole | null>(fromHeader ? null : UserRole.CUSTOMER);
  const [signingUp, setSigningUp] = useState(false);
  const activeRole = role ?? UserRole.CUSTOMER;

  const close = useCallback(() => dispatch(loginPromptClosed()), [dispatch]);
  const leaveFor = (path: string) => {
    close();
    void navigate(path);
  };

  const login = useLogin(activeRole, {
    onNavigate: close,
    onSwitchAudience: fromHeader
      ? () => setRole(activeRole === UserRole.CUSTOMER ? UserRole.PROVIDER : UserRole.CUSTOMER)
      : () => leaveFor(activeRole === UserRole.CUSTOMER ? RouterKeys.PRO_LOGIN : RouterKeys.LOGIN),
    onSignup: activeRole === UserRole.CUSTOMER ? () => setSigningUp(true) : undefined,
  });
  const signup = useCustomerSignup({
    onLogin: () => setSigningUp(false),
    onSwitchAudience: () => leaveFor(RouterKeys.PRO_SIGNUP),
    onHome: close,
  });
  const profile = useCompleteProfile(user);

  // Signed in (email, Google or a sign-up code). Providers go on to any unfinished onboarding; customers first
  // add a missing name or mobile here, then the popup is done.
  useEffect(() => {
    if (!user) return;
    if (user.role !== UserRole.CUSTOMER) {
      const unfinished = pendingOnboardingPath(user);
      close();
      if (unfinished) void navigate(unfinished);
      return;
    }
    if (needsProfile(user)) return;
    // The favourites popup would cover what they were doing (e.g. their job being posted)
    if (!fromHeader) dispatch(favoritesPromptDismissed());
    dispatch(loginPromptCompleted());
  }, [user, fromHeader, close, dispatch, navigate]);

  return {
    view: user && needsProfile(user) ? 'profile' : !role ? 'choose' : signingUp ? 'signup' : 'login',
    reason: fromHeader ? null : REASONS[reason],
    onChoose: setRole,
    onBack: fromHeader && role
      ? () => {
          setRole(null);
          setSigningUp(false);
        }
      : null,
    onClose: close,
    onSignup: (target) => {
      if (target === UserRole.PROVIDER) {
        leaveFor(RouterKeys.PRO_SIGNUP);
        return;
      }
      setRole(UserRole.CUSTOMER);
      setSigningUp(true);
    },
    login,
    signup,
    profile,
  };
};

/** The log-in popup. Mounted only while open, so its log-in hooks (and Google) load on demand. */
const LoginModalPage = ({ reason }: { reason: LoginReason }) => (
  <SuspenseWrapper fallback={null}>
    <LoginModalLayout {...useLoginModal(reason)} />
  </SuspenseWrapper>
);

export default LoginModalPage;
