import { useCallback } from 'react';
import type { LoginReason } from '@/common/CommonEnum';
import { UserRole } from '@/common/CommonEnum';
import { needsProfile } from '@/pages/auth/authRedirect';
import { useAppDispatch, useAppSelector } from '@/redux';
import { selectCurrentUser } from '@/redux/authSlice';
import { loginPromptOpened, waitForLoginPrompt } from '@/redux/loginPromptSlice';

/**
 * Guests browse and fill in forms freely; call `requireLogin(reason)` right before the step that needs an account.
 * Resolves true at once for a signed-in customer with a complete profile; otherwise opens the log-in popup (sign-up
 * and the missing name/mobile happen inside it) and resolves true once that's done, or false if it's closed.
 */
export const useRequireLogin = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const ready = user?.role === UserRole.CUSTOMER && !needsProfile(user);

  return useCallback(
    (reason: LoginReason) => {
      if (ready) return Promise.resolve(true);
      const signedIn = waitForLoginPrompt();
      dispatch(loginPromptOpened(reason));
      return signedIn;
    },
    [dispatch, ready],
  );
};
