import { Briefcase, Home, UserPlus } from 'lucide-react';
import CompleteProfileLayout from '@/clients/default/auth/screens/login/completeProfileLayout';
import LoginLayout from '@/clients/default/auth/screens/login/loginLayout';
import SignupLayout from '@/clients/default/auth/screens/signup/signupLayout';
import AuthHeader from '@/clients/default/auth/shared/authHeader';
import { UserRole } from '@/common/CommonEnum';
import { ListRow, ListSection, Notice, Sheet } from '@/components/ui';
import type { LoginModalLayoutProps } from '@/pages/auth/types/auth.dto';

const Choose = (p: LoginModalLayoutProps) => (
  <div className="flex flex-col gap-6">
    <AuthHeader title="Log in to Helpio" subtitle="Choose how you use Helpio." />
    <ListSection>
      <ListRow Icon={Home} tint="indigo" title="I need help at home" subtitle="Log in as a customer" onClick={() => p.onChoose(UserRole.CUSTOMER)} />
      <ListRow Icon={Briefcase} tint="amber" title="I'm a professional" subtitle="Find jobs and earn" onClick={() => p.onChoose(UserRole.PROVIDER)} />
    </ListSection>
    <ListSection title="New to Helpio?">
      <ListRow Icon={UserPlus} tint="emerald" title="Sign up as a customer" onClick={() => p.onSignup(UserRole.CUSTOMER)} />
      <ListRow Icon={Briefcase} tint="slate" title="Join as a pro" onClick={() => p.onSignup(UserRole.PROVIDER)} />
    </ListSection>
  </div>
);

/**
 * The log-in sheet: pick customer or professional (header only), then log in, sign up with the emailed code, or add
 * a missing name and mobile, all over the page underneath (nothing typed there is lost).
 */
const LoginModalLayout = (p: LoginModalLayoutProps) => (
  <Sheet
    open
    onClose={p.onClose}
    leading={p.onBack && p.view !== 'profile' ? { label: 'Back', onPress: p.onBack } : undefined}
    trailing={p.view === 'profile' ? undefined : { label: 'Cancel', onPress: p.onClose }}
    tall
  >
    {p.view === 'choose' ? (
      <Choose {...p} />
    ) : (
      <div className="flex flex-col gap-5">
        {p.reason && p.view !== 'profile' && (
          <Notice tone="brand" title={p.reason.title}>
            {p.reason.text}
          </Notice>
        )}
        {p.view === 'login' && <LoginLayout key={p.login.audience} {...p.login} />}
        {p.view === 'signup' && <SignupLayout {...p.signup} />}
        {p.view === 'profile' && <CompleteProfileLayout {...p.profile} />}
      </div>
    )}
  </Sheet>
);

export default LoginModalLayout;
