import { App } from 'antd';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { ProviderProfileLayout } from '@/clients';
import type { AuthUser } from '@/common/CommonDto';
import { JobStatus, LoginReason, UserRole } from '@/common/CommonEnum';
import SuspenseWrapper from '@/components/wrapper/SuspenseWrapper';
import { RouterKeys, toPath, withQuery } from '@/config/router/RouterKeys';
import { useRequireLogin } from '@/hooks/useRequireLogin';
import { useScreen } from '@/pages/main/screen.context';
import { apiErrorMessage } from '@/lib/apiError';
import { formatDays, formatShortDate, formatTime } from '@/lib/utils';
import { useGetMyJobsQuery, useInviteProviderMutation } from '@/pages/jobs/jobs.api';
import { useGetProviderQuery } from '@/pages/pros/pros.api';
import { useAppSelector } from '@/redux';
import { selectCurrentUser } from '@/redux/authSlice';
import type { ProviderProfileLayoutProps } from './types/providerProfile.dto';

/**
 * /pros/:id: a pro's public profile. Customers can send them one of their open jobs, or post a new one for them.
 * Guests see it too and can post a job for the pro (logging in only to post), or log in to send one they posted.
 */
const useProviderProfile = (id: string, user: AuthUser | null): ProviderProfileLayoutProps => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const requireLogin = useRequireLogin();
  // Guests get the customer's view: posting a job for this pro is open to them
  const isCustomer = !user || user.role === UserRole.CUSTOMER;
  const { data: pro, error, isLoading, refetch } = useGetProviderQuery({ id });
  const myJobs = useGetMyJobsQuery(undefined, { skip: !user || user.role !== UserRole.CUSTOMER });
  const [invite, { isLoading: sending }] = useInviteProviderMutation();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pickedJobId, setPickedJobId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [sendError, setSendError] = useState<string>();

  if (isLoading) return { status: 'loading' };
  if (!pro) return { status: 'error', message: apiErrorMessage(error), onRetry: refetch };

  const openJobs = (myJobs.data ?? []).filter((job) => job.status === JobStatus.OPEN);
  const selectedJobId = pickedJobId ?? openJobs[0]?.id ?? null;
  const slot = pro.availability[0];
  const name = pro.displayName;

  return {
    status: 'ready',
    provider: pro,
    hours: slot ? `${formatDays(pro.availability.map((s) => s.day))}, ${formatTime(slot.start)}–${formatTime(slot.end)}` : null,
    isOwnProfile: user?.id === pro.id,
    onBack: () => (window.history.length > 1 ? navigate(-1) : navigate(RouterKeys.SEARCH)),
    request: isCustomer
      ? {
          open: sheetOpen,
          onOpen: () => {
            setSendError(undefined);
            setSheetOpen(true);
          },
          onClose: () => setSheetOpen(false),
          providerName: name,
          jobs: !user
            ? { status: 'ready', items: [] }
            : myJobs.isLoading
            ? { status: 'loading' }
            : !myJobs.data
              ? { status: 'error', message: apiErrorMessage(myJobs.error), onRetry: myJobs.refetch }
              : {
                  status: 'ready',
                  items: openJobs.map((job) => ({
                    id: job.id,
                    title: job.title,
                    meta: [job.categoryName, job.areaName, `posted ${formatShortDate(job.updatedAt)}`].filter(Boolean).join(' · '),
                  })),
                },
          selectedJobId,
          onSelectJob: setPickedJobId,
          message: note,
          onMessageChange: setNote,
          sending,
          error: sendError,
          onSend: async () => {
            if (!selectedJobId) return;
            setSendError(undefined);
            try {
              await invite({ jobId: selectedJobId, providerId: pro.id, message: note.trim() || null }).unwrap();
              message.success(`Request sent. ${name} will reply with a quote.`);
              setSheetOpen(false);
              void navigate(toPath(RouterKeys.JOB_DETAIL, { id: selectedJobId }));
            } catch (e) {
              setSendError(apiErrorMessage(e));
            }
          },
          // A pro with one kind of work: the new job starts in that category
          onPostNew: () =>
            navigate(
              withQuery(RouterKeys.POST_JOB, {
                invite: pro.id,
                ...(pro.categories.length === 1 && pro.categories[0] && { category: pro.categories[0].id }),
              }),
            ),
          // Signing in brings their jobs in (the query starts once there's a user)
          onLogIn: user ? null : () => void requireLogin(LoginReason.SEND_JOB),
        }
      : null,
  };
};

const ProviderProfile = ({ id, user }: { id: string; user: AuthUser | null }) => {
  const props = useProviderProfile(id, user);
  useScreen({ title: props.status === 'ready' ? props.provider.displayName : 'Pro', back: true });
  return (
    <SuspenseWrapper>
      <ProviderProfileLayout {...props} />
    </SuspenseWrapper>
  );
};

/** /pros/:id: a pro's public profile. Keyed by id so the request sheet starts fresh per pro. */
const ProviderProfilePage = () => {
  const { id = '' } = useParams();
  const user = useAppSelector(selectCurrentUser);
  return <ProviderProfile key={id} id={id} user={user} />;
};

export default ProviderProfilePage;
