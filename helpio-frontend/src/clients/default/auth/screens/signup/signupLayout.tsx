import { Button, Form } from 'antd';
import { EmailField, NameField, PasswordField, PhoneField } from '@/clients/default/auth/shared/authFields';
import AuthHeader from '@/clients/default/auth/shared/authHeader';
import EmailCodeStep from '@/clients/default/auth/shared/emailCodeStep';
import GoogleSignIn from '@/clients/default/auth/shared/googleSignIn';
import PendingApproval from '@/clients/default/auth/shared/pendingApproval';
import { AlertBanner, ListRow, ListSection } from '@/components/ui';
import type { SignupLayoutProps } from '@/pages/auth/types/auth.dto';

/** /signup: Google first, then name, mobile, email and password in grouped rows, then the emailed code. */
const SignupLayout = (p: SignupLayoutProps) => (
  <div className="flex flex-col gap-6">
    {p.pending ? (
      <PendingApproval {...p.pending} />
    ) : p.code ? (
      <EmailCodeStep {...p.code} error={p.error} />
    ) : (
      <>
        <AuthHeader title="Create your account" subtitle="Book trusted help near you in minutes." />

        {p.error && <AlertBanner message={p.error} />}

        {p.google && <GoogleSignIn google={p.google} />}

        <Form form={p.form} layout="vertical" requiredMark={false} validateTrigger="onBlur" onFinish={p.onSubmit} className="flex flex-col gap-4">
          <div className="ios-group">
            <NameField />
            <PhoneField />
          </div>
          <div className="ios-group">
            <EmailField />
            <PasswordField />
          </div>
          <Button type="primary" htmlType="submit" size="large" block loading={p.submitting}>
            Create account
          </Button>
        </Form>
      </>
    )}

    <ListSection>
      <ListRow title="I already have an account" onClick={p.onLogin} />
      <ListRow title="I'm a professional" subtitle="Join as a pro and find jobs near you" onClick={p.onSwitchAudience} />
    </ListSection>

    <div className="px-4 text-center text-footnote text-slate-400">
      By continuing you agree to Helpio's Terms of Service and Privacy Policy.
    </div>
  </div>
);

export default SignupLayout;
