import { Form } from 'antd';
import { useState } from 'react';
import { UserRole } from '@/common/CommonEnum';
import type { SignupFormValues, SignupLayoutProps } from '@/pages/auth/types/auth.dto';
import { useGoogleSignIn } from './useGoogleSignIn';
import { useSignupCode } from './useSignupCode';

interface CustomerSignupOptions {
  onLogin: () => void;
  onSwitchAudience: () => void;
  /** The account waits for an admin: leave the "pending approval" note */
  onHome: () => void;
}

/**
 * Customer sign-up (the /signup page and the log-in popup): details + password, then the emailed code. The code
 * starts the session, so the screen moves on by watching the signed-in user.
 */
export const useCustomerSignup = ({ onLogin, onSwitchAudience, onHome }: CustomerSignupOptions): SignupLayoutProps => {
  const [form] = Form.useForm<SignupFormValues>();
  const signup = useSignupCode(UserRole.CUSTOMER);
  const [googleError, setGoogleError] = useState<string>();
  const google = useGoogleSignIn(setGoogleError);

  return {
    form,
    submitting: signup.sending,
    error: signup.error ?? googleError,
    onSubmit: ({ name, email, phone, password }) => {
      setGoogleError(undefined);
      void signup.send({ name: name.trim(), email, phone, password });
    },
    code: signup.step,
    pending: signup.pending ? { email: signup.pending, onHome } : null,
    google,
    onLogin,
    onSwitchAudience,
  };
};
