import { Segmented, Skeleton } from 'antd';
import { ClipboardList, Plus } from 'lucide-react';
import { JobCard } from '@/components/common';
import { AlertBanner, EmptyState, LargeTitle } from '@/components/ui';
import type { MyJobsLayoutProps } from '@/pages/jobs/screens/myJobs/types/myJobs.dto';

/** /jobs: the customer's jobs by stage, newest activity first, as one grouped list. */
const MyJobsLayout = (p: MyJobsLayoutProps) => (
  <div className="flex flex-col gap-4">
    <LargeTitle
      title="My jobs"
      trailing={
        <button
          type="button"
          onClick={p.onPostJob}
          aria-label="Post a job"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 text-white active:bg-indigo-700"
        >
          <Plus size={22} strokeWidth={2.4} />
        </button>
      }
    />

    <div className="sticky -top-5 z-10 -mx-5 bg-slate-100/95 px-5 py-2 backdrop-blur-xl">
      <Segmented block value={p.tab} options={p.tabs} onChange={p.onTabChange} />
    </div>

    {p.jobs.status === 'loading' && (
      <div className="rounded-2xl bg-white p-4">
        <Skeleton active paragraph={{ rows: 4 }} />
      </div>
    )}
    {p.jobs.status === 'error' && <AlertBanner message={p.jobs.message} onRetry={p.jobs.onRetry} />}
    {p.jobs.status === 'ready' &&
      (p.jobs.items.length ? (
        <div className="overflow-hidden rounded-2xl bg-white">
          {p.jobs.items.map(({ id, ...card }) => (
            <JobCard key={id} {...card} grouped />
          ))}
        </div>
      ) : (
        <EmptyState Icon={ClipboardList} text={p.jobs.emptyText} actionLabel="Post a job" onAction={p.onPostJob} />
      ))}
  </div>
);

export default MyJobsLayout;
