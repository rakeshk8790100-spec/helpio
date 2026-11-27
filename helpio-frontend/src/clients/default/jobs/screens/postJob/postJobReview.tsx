import { Alert, Button, Drawer } from 'antd';
import { LockKeyhole, Send, Video } from 'lucide-react';
import type { PostJobReviewProps } from '@/pages/jobs/screens/postJob/types/postJob.dto';

/**
 * "Review your job": what pros will see, then Post. For a guest the button says logging in comes next; the job
 * stays saved on the device whatever they do in the log-in popup.
 */
const PostJobReview = (r: PostJobReviewProps) => (
  <Drawer open={r.open} onClose={r.onEdit} placement="bottom" height="auto" title="Review your job" destroyOnHidden>
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-bold tracking-normal text-slate-900">{r.title}</h2>
        <div className="mt-1 text-xs text-slate-500">Pros see your area and a rough distance only, until you hire one.</div>
      </div>

      {r.invitee && (
        <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2.5 text-sm text-indigo-900">
          <Send size={16} className="shrink-0 text-indigo-600" />
          {r.invitee} gets this job first.
        </div>
      )}

      <dl className="flex flex-col divide-y divide-slate-100 rounded-2xl border border-slate-100">
        {r.rows.map((row) => (
          <div key={row.label} className="grid grid-cols-[6rem_1fr] gap-3 px-3 py-2.5 text-sm">
            <dt className="text-slate-500">{row.label}</dt>
            <dd className="line-clamp-3 min-w-0 break-words text-slate-900">{row.value}</dd>
          </div>
        ))}
      </dl>

      {r.photos.length > 0 && (
        <div role="list" aria-label="Photos" className="flex gap-2 overflow-x-auto">
          {r.photos.map((photo) => (
            <div key={photo.id} role="listitem" className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
              {photo.isVideo ? (
                <span className="flex h-full w-full items-center justify-center text-slate-500" aria-label="Video">
                  <Video size={20} />
                </span>
              ) : (
                <img src={photo.url} alt="" className="h-full w-full object-cover" />
              )}
            </div>
          ))}
        </div>
      )}

      {r.note && <Alert type="info" showIcon title={r.note} />}
      {r.error && <Alert type="error" showIcon title={r.error} />}

      <div className="flex flex-col gap-2">
        <Button type="primary" size="large" block loading={r.posting} onClick={r.onConfirm}>
          {r.needsLogin ? 'Log in and post' : 'Post job'}
        </Button>
        {r.needsLogin && (
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <LockKeyhole size={12} />
            Takes a moment. Your job is saved on this device.
          </div>
        )}
        <Button size="large" block onClick={r.onEdit} disabled={r.posting}>
          Edit
        </Button>
      </div>
    </div>
  </Drawer>
);

export default PostJobReview;
