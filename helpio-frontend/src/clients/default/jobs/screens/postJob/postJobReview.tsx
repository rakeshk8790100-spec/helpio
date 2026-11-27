import { Button } from 'antd';
import { LockKeyhole, Video } from 'lucide-react';
import { AlertBanner, ListRow, ListSection, Notice, Sheet } from '@/components/ui';
import type { PostJobReviewProps } from '@/pages/jobs/screens/postJob/types/postJob.dto';

/**
 * "Review your job" (the checkout step): what pros will see, then Post. For a guest the button says logging in comes
 * next; the job stays saved on the device whatever they do in the log-in sheet.
 */
const PostJobReview = (r: PostJobReviewProps) => (
  <Sheet
    open={r.open}
    onClose={r.onEdit}
    title="Review your job"
    leading={{ label: 'Edit', onPress: r.onEdit, disabled: r.posting }}
    footer={
      <div className="flex flex-col gap-2">
        {r.error && <AlertBanner message={r.error} />}
        <Button type="primary" size="large" block loading={r.posting} onClick={r.onConfirm}>
          {r.needsLogin ? 'Log in & post' : 'Post job'}
        </Button>
        {r.needsLogin && (
          <div className="flex items-center justify-center gap-1.5 text-footnote text-slate-500">
            <LockKeyhole size={13} />
            Your job is saved on this device meanwhile
          </div>
        )}
      </div>
    }
  >
    <div className="flex flex-col gap-5">
      <div className="px-1 pt-1">
        <h2 className="text-title2 text-slate-900">{r.title}</h2>
        <div className="mt-1 text-subhead text-slate-500">Pros see your area and a rough distance only, until you hire one.</div>
      </div>

      {r.invitee && <Notice tone="brand">{r.invitee} gets this job first.</Notice>}
      {r.note && <Notice tone="info">{r.note}</Notice>}

      <ListSection>
        {r.rows.map((row) => (
          <ListRow key={row.label} title={<span className="text-slate-500">{row.label}</span>} subtitle={<span className="text-body text-slate-900">{row.value}</span>} />
        ))}
      </ListSection>

      {r.photos.length > 0 && (
        <ListSection title={`Photos (${r.photos.length})`} variant="card">
          <div role="list" aria-label="Photos" className="scrollbar-none -m-1 flex gap-2 overflow-x-auto p-1">
            {r.photos.map((photo) => (
              <div key={photo.id} role="listitem" className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                {photo.isVideo ? (
                  <span className="flex h-full w-full items-center justify-center text-slate-500" aria-label="Video">
                    <Video size={22} />
                  </span>
                ) : (
                  <img src={photo.url} alt="" className="h-full w-full object-cover" />
                )}
              </div>
            ))}
          </div>
        </ListSection>
      )}
    </div>
  </Sheet>
);

export default PostJobReview;
