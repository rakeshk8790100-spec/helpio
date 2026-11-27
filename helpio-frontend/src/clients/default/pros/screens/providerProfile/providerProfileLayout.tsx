import { Button, Input, Skeleton } from 'antd';
import { BadgeCheck, CalendarDays, FilePlus, MapPin, Navigation, Send, Star } from 'lucide-react';
import { PROFICIENCY_LABEL } from '@/components/common';
import { AlertBanner, Avatar, BottomBar, ListRow, ListSection, Notice, PageSkeleton, RatingStars, Sheet } from '@/components/ui';
import { formatShortDate } from '@/lib/utils';
import type { ProviderProfileLayoutProps, RequestSheetProps } from '@/pages/pros/screens/providerProfile/types/providerProfile.dto';

const RequestSheet = (r: RequestSheetProps) => {
  const hasJobs = r.jobs.status === 'ready' && r.jobs.items.length > 0;
  return (
    <Sheet
      open={r.open}
      onClose={r.onClose}
      title="Ask for a quote"
      leading={{ label: 'Cancel', onPress: r.onClose }}
      footer={
        <div className="flex flex-col gap-2">
          {r.error && <AlertBanner message={r.error} />}
          {hasJobs ? (
            <Button type="primary" size="large" block icon={<Send size={18} />} disabled={!r.selectedJobId} loading={r.sending} onClick={r.onSend}>
              Send request
            </Button>
          ) : (
            <Button type="primary" size="large" block icon={<FilePlus size={18} />} onClick={r.onPostNew}>
              Post a job for {r.providerName}
            </Button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <p className="px-1 text-subhead text-slate-500">
          {r.onLogIn
            ? `Describe your job and ${r.providerName} sees it first, then replies with a price. You log in only when you post.`
            : `${r.providerName} sees your job first and replies with a price. You pay only after you approve the work.`}
        </p>
        {r.jobs.status === 'loading' && <Skeleton active paragraph={{ rows: 2 }} />}
        {r.jobs.status === 'error' && <AlertBanner message={r.jobs.message} onRetry={r.jobs.onRetry} />}
        {hasJobs && r.jobs.status === 'ready' && (
          <>
            <ListSection title="Send one of your jobs">
              {r.jobs.items.map((job) => (
                <ListRow
                  key={job.id}
                  title={job.title}
                  subtitle={job.meta}
                  selected={job.id === r.selectedJobId}
                  onClick={() => r.onSelectJob(job.id)}
                />
              ))}
            </ListSection>
            <div className="rounded-2xl bg-white px-4 py-3">
              <Input.TextArea
                variant="borderless"
                autoSize={{ minRows: 2, maxRows: 5 }}
                maxLength={2000}
                value={r.message}
                onChange={(e) => r.onMessageChange(e.target.value)}
                placeholder={`Note for ${r.providerName} (optional)`}
                aria-label="Note for the pro"
                className="!px-0"
              />
            </div>
            <ListSection>
              <ListRow Icon={FilePlus} title={`Post a new job for ${r.providerName}`} onClick={r.onPostNew} />
            </ListSection>
          </>
        )}
        {r.onLogIn && (
          <ListSection footer="Log in to pick from jobs you already posted.">
            <ListRow Icon={Send} tint="slate" title="Already posted one? Log in" onClick={r.onLogIn} />
          </ListSection>
        )}
      </div>
    </Sheet>
  );
};

/** /pros/:id: a pro's public profile (no exact location or contact), with "Ask for a quote" pinned at the bottom. */
const ProviderProfileLayout = (p: ProviderProfileLayoutProps) => {
  if (p.status === 'loading') return <PageSkeleton />;
  if (p.status === 'error') return <AlertBanner message={p.message} onRetry={p.onRetry} />;
  const pro = p.provider;
  const level = [PROFICIENCY_LABEL[pro.topProficiency], pro.maxYearsExperience && `${pro.maxYearsExperience} yrs experience`].filter(Boolean).join(' · ');

  return (
    <div className="flex min-h-full flex-col gap-6">
      {/* Who */}
      <div className="flex flex-col items-center pt-2 text-center">
        <Avatar name={pro.displayName} src={pro.avatarUrl} size="xl" />
        <h1 className="mt-3 flex items-center gap-1.5 text-title2 text-slate-900">
          {pro.displayName}
          <BadgeCheck size={20} className="text-indigo-500" aria-label="Helpio pro" />
        </h1>
        {level && <div className="mt-0.5 text-subhead text-slate-500">{level}</div>}
        {pro.rating.count > 0 && pro.rating.average !== null && (
          <div className="mt-2">
            <RatingStars value={pro.rating.average} count={pro.rating.count} size={16} />
          </div>
        )}
      </div>

      {p.isOwnProfile && <Notice tone="warning">This is how customers see your profile.</Notice>}

      <ListSection>
        {pro.areaName && (
          <ListRow
            Icon={MapPin}
            tint="sky"
            title={pro.areaName}
            subtitle={pro.approxDistanceKm !== null ? `About ${pro.approxDistanceKm} km away` : undefined}
          />
        )}
        {pro.radiusKm && <ListRow Icon={Navigation} tint="emerald" title={`Travels up to ${pro.radiusKm} km`} />}
        {p.hours && <ListRow Icon={CalendarDays} tint="amber" title="Working hours" subtitle={p.hours} />}
      </ListSection>

      {pro.bio && (
        <ListSection title="About" variant="card">
          <p className="whitespace-pre-line text-body text-slate-700">{pro.bio}</p>
        </ListSection>
      )}

      {pro.categories.map((category, index) => (
        <ListSection key={category.id} title={index === 0 ? `Skills · ${pro.skillCount}` : undefined}>
          <div className="px-4 pt-3 pb-1 text-headline text-slate-900">{category.name}</div>
          {category.skills.map((s) => (
            <ListRow
              key={s.skillId}
              title={s.name}
              value={`${PROFICIENCY_LABEL[s.proficiency]}${s.yearsExperience !== null ? ` · ${s.yearsExperience} yrs` : ''}`}
            />
          ))}
        </ListSection>
      ))}

      <ListSection title={pro.rating.count ? `Reviews · ${pro.rating.count}` : 'Reviews'}>
        {pro.reviews.length ? (
          pro.reviews.map((review) => (
            <div key={review.id} className="relative flex flex-col gap-1.5 px-4 py-3">
              <span aria-hidden className="absolute top-0 right-0 left-4 h-px bg-slate-200/80 [:first-child>&]:hidden" />
              <div className="flex items-center justify-between gap-2">
                <RatingStars value={review.rating} />
                <span className="text-footnote text-slate-400">
                  {review.reviewerLabel} · {formatShortDate(review.createdAt)}
                </span>
              </div>
              {review.comment && <div className="whitespace-pre-line text-body text-slate-700">{review.comment}</div>}
            </div>
          ))
        ) : (
          <ListRow Icon={Star} tint="slate" title="No reviews yet" subtitle={`They appear after ${pro.displayName}'s first jobs on Helpio.`} />
        )}
      </ListSection>

      {p.request && (
        <BottomBar>
          <Button type="primary" size="large" block icon={<Send size={18} />} onClick={p.request.onOpen}>
            Ask {pro.displayName} for a quote
          </Button>
        </BottomBar>
      )}
      {p.request && <RequestSheet {...p.request} />}
    </div>
  );
};

export default ProviderProfileLayout;
