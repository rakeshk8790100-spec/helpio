import { Button, Form } from 'antd';
import { EmailField, PasswordField } from '@/clients/default/auth/shared/authFields';
import AuthHeader from '@/clients/default/auth/shared/authHeader';
import GoogleSignIn from '@/clients/default/auth/shared/googleSignIn';
import { UserRole } from '@/common/CommonEnum';
import { AlertBanner, ListRow, ListSection } from '@/components/ui';
import type { LoginLayoutProps } from '@/pages/auth/types/auth.dto';

const COPY = {
  [UserRole.CUSTOMER]: {
    title: 'Welcome back',
    subtitle: 'Log in to book trusted help near you.',
    signupAction: 'Create an account',
    switchAction: "I'm a professional",
  },
  [UserRole.PROVIDER]: {
    title: 'Log in as a pro',
    subtitle: 'Pick up nearby jobs and keep track of your earnings.',
    signupAction: 'Join as a pro',
    switchAction: 'I need help at home',
  },
};

/** /login and /pro/login: Google first (customers), then email + password in a grouped form. */
const LoginLayout = (p: LoginLayoutProps) => {
  const copy = COPY[p.audience];
  const isCustomer = p.audience === UserRole.CUSTOMER;

  return (
    <div className="flex flex-col gap-6">
      <AuthHeader
        title={copy.title}
        subtitle={p.continuing ? 'Log in or create an account to continue.' : copy.subtitle}
        forProfessionals={!isCustomer}
      />

      {p.error && <AlertBanner message={p.error} />}

      {p.google && <GoogleSignIn google={p.google} />}

      <Form
        form={p.form}
        layout="vertical"
        requiredMark={false}
        validateTrigger="onBlur"
        initialValues={p.initialValues}
        onFinish={p.onSubmit}
        className="flex flex-col gap-3"
      >
        <div className="ios-group">
          <EmailField />
          <PasswordField autoComplete="current-password" />
        </div>
        <button
          type="button"
          onClick={p.onForgotPassword}
          className="-my-1 self-end py-2 text-subhead font-medium text-indigo-600 active:opacity-60"
        >
          Forgot password?
        </button>
        <Button type="primary" htmlType="submit" size="large" block loading={p.submitting}>
          Log in
        </Button>
      </Form>

      <ListSection>
        <ListRow title={copy.signupAction} subtitle={isCustomer ? 'New to Helpio? It takes a minute.' : undefined} onClick={p.onSignup} />
        <ListRow title={copy.switchAction} onClick={p.onSwitchAudience} />
      </ListSection>

      {isCustomer && (
        <div className="px-4 text-center text-footnote text-slate-400">
          By continuing you agree to Helpio's Terms of Service and Privacy Policy.
        </div>
      )}
    </div>
  );
};

export default LoginLayout;
