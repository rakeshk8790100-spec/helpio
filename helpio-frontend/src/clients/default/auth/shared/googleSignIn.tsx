import { Spin } from 'antd';
import { GoogleButton } from '@/components/ui';
import type { GoogleOption } from '@/pages/auth/types/auth.dto';

/**
 * Continue with Google, the fastest way in, placed above the email form with an "or" divider under it. Shows a busy
 * overlay while the backend checks the token, and a reminder in development builds when no client ID is configured.
 */
const GoogleSignIn = ({ google }: { google: GoogleOption }) => (
  <div className="flex flex-col gap-4">
    {google.configured ? (
      <div className="relative flex min-h-11 justify-center">
        <GoogleButton clientId={google.clientId} onCredential={google.onCredential} />
        {google.loading && (
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-white/80">
            <Spin size="small" />
          </div>
        )}
      </div>
    ) : (
      <div role="note" className="rounded-2xl bg-white px-4 py-3 text-center text-footnote text-slate-500">
        Continue with Google appears here once VITE_GOOGLE_CLIENT_ID is set (shown in development only).
      </div>
    )}
    <div className="flex items-center gap-3 text-footnote text-slate-400">
      <span className="h-px flex-1 bg-slate-200" />
      or use your email
      <span className="h-px flex-1 bg-slate-200" />
    </div>
  </div>
);

export default GoogleSignIn;
