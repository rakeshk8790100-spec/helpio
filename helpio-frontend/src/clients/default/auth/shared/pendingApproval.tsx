import { Button } from 'antd';
import { Hourglass } from 'lucide-react';

/** Sign-up done, but an admin approves new accounts first: no session until they do. */
const PendingApproval = ({ email, onHome }: { email: string; onHome: () => void }) => (
  <div className="flex flex-col items-start gap-4">
    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500 text-white">
      <Hourglass size={22} />
    </span>
    <div role="status">
      <h1 className="text-title2 text-slate-900">Thanks! Your account is waiting for approval</h1>
      <div className="mt-1 text-subhead text-slate-500">
        Helpio checks every new account. We'll email <span className="font-medium text-slate-900">{email}</span> as soon as
        yours is approved, then you can log in with your email and password.
      </div>
    </div>
    <Button size="large" block onClick={onHome}>
      Back to Helpio
    </Button>
  </div>
);

export default PendingApproval;
