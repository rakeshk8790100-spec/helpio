import { Button, Form } from 'antd';
import { MailCheck } from 'lucide-react';
import { AlertBanner } from '@/components/ui';
import { OTP_LENGTH } from '@/common/CommonEnum';
import type { EmailCodeStepProps } from '@/pages/auth/types/auth.dto';
import { OtpField } from './authFields';

/** Sign-up, after the details: enter the code emailed to prove the address (also the admin console's log-in code). */
const EmailCodeStep = ({
  error,
  title = 'Verify your email',
  submitLabel = 'Verify & continue',
  ...p
}: EmailCodeStepProps & { error?: string; title?: string; submitLabel?: string }) => (
  <div className="flex flex-col gap-6">
    <div className="flex flex-col items-start gap-3">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white">
        <MailCheck size={22} />
      </span>
      <div>
        <h1 className="text-largetitle text-slate-900">{title}</h1>
        <div className="mt-1 text-subhead text-slate-500">
          We sent a {OTP_LENGTH}-digit code to <span className="font-medium text-slate-900">{p.email}</span>.{' '}
          <button type="button" onClick={p.onChangeEmail} className="-my-2 py-2 font-medium text-indigo-600 active:opacity-60">
            Change
          </button>
        </div>
      </div>
    </div>

    {error && <AlertBanner message={error} />}

    <section className="rounded-2xl bg-white p-5">
      <Form form={p.form} layout="vertical" requiredMark={false} preserve={false} onFinish={p.onSubmit}>
        <OtpField />
        <Button type="primary" htmlType="submit" size="large" block loading={p.submitting}>
          {submitLabel}
        </Button>
        <div className="mt-4 text-center text-subhead text-slate-500">
          Didn't get it? Check spam, or{' '}
          {p.resendIn > 0 ? (
            <span className="text-slate-500">resend in {p.resendIn}s</span>
          ) : (
            <Button type="link" onClick={p.onResend} loading={p.resending} className="!h-auto !p-0 !font-semibold">
              resend the code
            </Button>
          )}
        </div>
      </Form>
    </section>
  </div>
);

export default EmailCodeStep;
