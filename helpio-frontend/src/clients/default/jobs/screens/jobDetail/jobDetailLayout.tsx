import { Button } from 'antd';
import { CirclePlay, Hourglass, MessageCircle, Search, Trash2 } from 'lucide-react';
import JobPaymentBlock from '@/clients/default/jobs/shared/jobPayment';
import JobProgressBlock from '@/clients/default/jobs/shared/jobProgress';
import JobReviewBlock from '@/clients/default/jobs/shared/jobReview';
import JobSummaryBlock from '@/clients/default/jobs/shared/jobSummary';
import { InviteStatus } from '@/common/CommonEnum';
import { QuoteCard } from '@/components/common';
import { ActionSheet, AlertBanner, Avatar, EmptyState, ListRow, ListSection, Notice, PageSkeleton, StatusBadge } from '@/components/ui';
import type { BadgeTone } from '@/components/ui';
import { formatINR } from '@/lib/utils';
import type { JobDetailLayoutProps } from '@/pages/jobs/screens/jobDetail/types/jobDetail.dto';

const INVITE_BADGE: Record<InviteStatus, { label: string; tone: BadgeTone }> = {
  [InviteStatus.PENDING]: { label: 'Waiting', tone: 'warning' },
  [InviteStatus.QUOTED]: { label: 'Quoted', tone: 'success' },
  [InviteStatus.DECLINED]: { label: 'Declined', tone: 'neutral' },
};

type Ready = Extract<JobDetailLayoutProps, { status: 'ready' }>;

/** The hired pro: the screen's one gradient card, with the PIN to share and the chat */
const HiredCard = ({ hired }: { hired: NonNullable<Ready['hired']> }) => (
  <section className="rounded-3xl bg-linear-to-br from-indigo-500 to-violet-500 p-5 text-white">
    <div className="text-footnote font-semibold text-white/75">Your pro</div>
    <button type="button" onClick={hired.onOpen} className="mt-2 flex w-full items-center gap-3 text-left active:opacity-80">
      <Avatar name={hired.pro.providerLabel} src={hired.pro.avatarUrl} size="md" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-headline">{hired.pro.providerLabel}</span>
        <span className="block text-subhead text-white/80">Hired for {formatINR(hired.pro.amount)}</span>
      </span>
      <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-caption font-semibold">Hired</span>
    </button>
    {hired.pin && (
      <div className="mt-4 rounded-2xl bg-white/15 p-4 text-center">
        <div className="text-footnote font-semibold text-white/75">Start PIN · share it at the door</div>
        {hired.pin.locked ? (
          <>
            <div role="alert" className="mt-1 text-subhead font-semibold">
              Your pro entered a wrong PIN too many times.
            </div>
            <button
              type="button"
              onClick={hired.pin.onReset}
              disabled={hired.pin.resetting}
              className="mt-3 h-11 w-full rounded-xl bg-white text-body font-semibold text-indigo-700 active:opacity-80 disabled:opacity-60"
            >
              {hired.pin.resetting ? 'Getting a new PIN…' : 'Get a new PIN'}
            </button>
          </>
        ) : (
          <>
            <div className="mt-1 font-mono text-4xl font-bold tracking-[0.3em]" aria-label={`Start PIN ${hired.pin.value.split('').join(' ')}`}>
              {hired.pin.value}
            </div>
            <button
              type="button"
              onClick={hired.pin.onReset}
              disabled={hired.pin.resetting}
              className="mt-1 h-9 text-footnote font-medium text-white/85 active:opacity-60 disabled:opacity-60"
            >
              {hired.pin.resetting ? 'Getting a new PIN…' : 'Get a new PIN'}
            </button>
          </>
        )}
      </div>
    )}
    {hired.startedLabel && (
      <div className="mt-3 flex items-center gap-2 text-subhead font-semibold">
        <CirclePlay size={16} />
        {hired.startedLabel}
      </div>
    )}
    <div className="mt-3 text-subhead text-white/85">{hired.nextStep}</div>
    <button
      type="button"
      onClick={hired.chat.onOpen}
      className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white text-body font-semibold text-indigo-700 active:opacity-80"
    >
      <MessageCircle size={18} />
      Message {hired.pro.providerLabel}
      {hired.chat.unread > 0 && <span className="rounded-full bg-red-500 px-1.5 text-caption font-bold text-white">{hired.chat.unread}</span>}
    </button>
  </section>
);

/** /jobs/:id: the customer's job. What needs a decision comes first: the quotes, then who was asked, then details. */
const JobDetailLayout = (p: JobDetailLayoutProps) => {
  if (p.status === 'loading') return <PageSkeleton />;
  if (p.status === 'error') return <AlertBanner message={p.message} onRetry={p.onRetry} />;

  return (
    <div className="flex flex-col gap-6">
      <JobSummaryBlock summary={p.summary} part="head" />

      {p.hired && <HiredCard hired={p.hired} />}

      {p.payment && <JobPaymentBlock payment={p.payment} />}
      {p.review && <JobReviewBlock review={p.review} />}
      {p.progress && <JobProgressBlock progress={p.progress} />}

      {p.draft && (
        <div className="flex flex-col gap-3">
          <Notice tone="info" title="This job is a draft">
            Pros can't see it until you post it.
          </Notice>
          <Button type="primary" block size="large" onClick={p.draft.onContinue}>
            Continue editing
          </Button>
          <ListSection>
            <ListRow Icon={Trash2} title={p.draft.deleting ? 'Deleting…' : 'Delete draft'} destructive onClick={p.draft.onDelete} disabled={p.draft.deleting} />
          </ListSection>
        </div>
      )}

      {p.quotes && (
        <section className="flex flex-col gap-3">
          <h2 className="px-1 text-title2 text-slate-900">{p.quotes.items.length ? `Quotes (${p.quotes.items.length})` : 'Quotes'}</h2>
          {p.quotes.items.length ? (
            p.quotes.items.map(({ quote, cheapest, onOpenPro, onAccept, onReject, acting }) => (
              <QuoteCard
                key={quote.id}
                quote={quote}
                cheapest={cheapest}
                onOpenPro={onOpenPro}
                onAccept={onAccept}
                onReject={onReject}
                acting={acting}
                disabled={Boolean(p.quotes?.busy)}
              />
            ))
          ) : (
            <EmptyState Icon={Hourglass} title="Waiting for quotes" text="Your job is live. Pros nearby usually quote within minutes." />
          )}
          {p.edit?.hasQuotes && <p className="px-4 text-footnote text-slate-500">If you edit the job, pros who already quoted will see the changes.</p>}
        </section>
      )}

      {(p.invites.length > 0 || p.onFindPros) && (
        <ListSection title={p.invites.length ? 'Pros you asked' : 'Ask a pro directly'}>
          {p.invites.map(({ invite, onOpen }) => {
            const badge = INVITE_BADGE[invite.status];
            return (
              <ListRow
                key={invite.providerId}
                leading={<Avatar name={invite.providerLabel} src={invite.avatarUrl} size="sm" />}
                title={invite.providerLabel}
                trailing={<StatusBadge label={badge.label} tone={badge.tone} />}
                onClick={onOpen}
              />
            );
          })}
          {p.onFindPros && (
            <ListRow Icon={Search} title="Find a pro" subtitle="Send this job to a pro you choose" onClick={p.onFindPros} />
          )}
        </ListSection>
      )}

      <JobSummaryBlock summary={p.summary} part="details" />

      {p.confirm && (
        <ActionSheet
          open
          onClose={p.confirm.onCancel}
          title={p.confirm.title}
          message={p.confirm.message}
          actions={[{ label: p.confirm.actionLabel, destructive: p.confirm.destructive, primary: !p.confirm.destructive, onPress: p.confirm.onConfirm }]}
        />
      )}
    </div>
  );
};

export default JobDetailLayout;
