import { Button, Form } from 'antd';
import { NameField, PhoneField } from '@/clients/default/auth/shared/authFields';
import { AlertBanner, LargeTitle } from '@/components/ui';
import type { CompleteProfileLayoutProps } from '@/pages/auth/types/auth.dto';

/** One-time step after Google sign-in when the account has no name or mobile number yet. */
const CompleteProfileLayout = (p: CompleteProfileLayoutProps) => (
  <div className="flex flex-col gap-6">
    <LargeTitle
      title="One last step"
      subtitle="Add your mobile number so pros can reach you once you hire. It stays private until then."
    />

    {p.error && <AlertBanner message={p.error} />}

    <Form
      form={p.form}
      layout="vertical"
      requiredMark={false}
      validateTrigger="onBlur"
      initialValues={p.initialValues}
      onFinish={p.onSubmit}
      className="flex flex-col gap-4"
    >
      <div className="ios-group">
        <NameField />
        <PhoneField />
      </div>
      <Button type="primary" htmlType="submit" size="large" block loading={p.submitting}>
        Save and continue
      </Button>
    </Form>

    <div className="text-center text-subhead text-slate-500">
      Signed in as {p.email}.{' '}
      <button type="button" onClick={p.onLogout} className="-my-2 py-2 font-semibold text-indigo-600 active:opacity-60">
        Log out
      </button>
    </div>
  </div>
);

export default CompleteProfileLayout;
