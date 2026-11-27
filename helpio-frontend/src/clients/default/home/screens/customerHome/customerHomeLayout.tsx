import { Skeleton } from 'antd';
import { ClipboardList, Heart, Plus, SearchX, Siren } from 'lucide-react';
import type { JobItem } from '@/common/JobDisplay';
import {
  ActiveJobCard,
  CategoryGrid,
  JobCard,
  PostJobComposer,
  ProviderCard,
} from '@/components/common';
import { AlertBanner, Chip, EmptyState, HScroll, LargeTitle, ListRow, ListSection, SearchField, SectionHeader } from '@/components/ui';
import type { CustomerHomeLayoutProps } from '@/pages/home/screens/customerHome/types/customerHome.dto';

/** A group of the customer's jobs as rows of one white list (iOS grouped list) */
const JobList = ({ title, items, actionLabel, onAction }: { title: string; items: JobItem[]; actionLabel?: string; onAction?: () => void }) =>
  items.length > 0 && (
    <ListSection title={title} action={actionLabel && onAction ? { label: actionLabel, onPress: onAction } : undefined}>
      {items.map(({ id, ...card }) => (
        <JobCard key={id} {...card} grouped />
      ))}
    </ListSection>
  );

/** Signed-in customer home: live job first, then quotes to decide on, jobs in flight, drafts, then discovery. */
const CustomerHomeLayout = (p: CustomerHomeLayoutProps) => {
  const { jobs, favorites } = p;
  const noJobs =
    jobs.status === 'ready' && !jobs.active && !jobs.decisions.length && !jobs.waiting.length && !jobs.drafts.length;

  return (
    <div className="flex flex-col gap-6">
      {/* ① Greeting and search */}
      <LargeTitle title={`Hi, ${p.firstName}`} subtitle="What needs doing today?" />
      <div className="sticky -top-5 z-20 -mx-5 -mt-3 bg-slate-100/95 px-5 py-2 backdrop-blur-xl">
        <SearchField onPress={p.onSearch} placeholder="Find a plumber, electrician, cleaner…" />
      </div>

      {/* ② Jobs, by urgency */}
      {jobs.status === 'loading' && (
        <div className="rounded-2xl bg-white p-4">
          <Skeleton active paragraph={{ rows: 3 }} />
        </div>
      )}
      {jobs.status === 'error' && <AlertBanner message={jobs.message} onRetry={jobs.onRetry} />}
      {jobs.status === 'ready' && (
        <>
          {jobs.active && <ActiveJobCard {...jobs.active} />}
          <JobList title="Quotes to review" items={jobs.decisions} actionLabel="All jobs" onAction={jobs.onSeeAll} />
          <JobList title="Waiting for quotes" items={jobs.waiting} />
          <JobList title="Drafts" items={jobs.drafts} />
          {noJobs && (
            <EmptyState
              Icon={ClipboardList}
              text="No jobs yet. Post one and get quotes from verified pros nearby."
              actionLabel="Post a job"
              onAction={p.onPostJob}
            />
          )}
        </>
      )}

      {/* ③ Start something new */}
      <div className="flex flex-col gap-3">
        <PostJobComposer {...p.composer} />
        <ListSection>
          <ListRow Icon={Siren} tint="red" title="Emergency? Get priority help" subtitle="Leaks, sparks, no power or water" onClick={p.onEmergencyJob} />
        </ListSection>
      </div>

      {/* ④ Discovery */}
      <section>
        <SectionHeader title={p.categories.title} />
        <CategoryGrid categories={p.categories.items} onSelect={p.categories.onSelect} onMore={p.categories.onMore} />
      </section>
      {p.myFavorites && (
        <section>
          <SectionHeader title="Your favourite services" actionLabel="Edit" onAction={p.myFavorites.onEdit} />
          <CategoryGrid categories={p.myFavorites.items} onSelect={p.myFavorites.onSelect} />
          {p.myFavorites.remaining > 0 && (
            <button
              type="button"
              onClick={p.myFavorites.onEdit}
              className="mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-white text-subhead font-semibold text-indigo-600 active:bg-slate-50"
            >
              <Plus size={16} />
              Add {p.myFavorites.remaining} more favourite{p.myFavorites.remaining === 1 ? '' : 's'}
            </button>
          )}
        </section>
      )}
      {favorites?.kind === 'pick' && (
        <ListSection>
          <ListRow
            Icon={Heart}
            tint="red"
            title="Pick your favourite services"
            subtitle="We'll show pros near you who offer them, right here."
            onClick={favorites.onPick}
          />
        </ListSection>
      )}
      {favorites?.kind === 'pros' && (
        <section>
          <SectionHeader title="Available for your favourites" actionLabel="Edit" onAction={favorites.onEdit} />
          <div className="scrollbar-none -mx-5 mb-3 flex gap-2 overflow-x-auto px-5">
            {favorites.chips.map((chip) => (
              <Chip key={chip.value} active={chip.value === favorites.selected} onClick={() => favorites.onSelect(chip.value)}>
                {chip.label}
              </Chip>
            ))}
          </div>
          {favorites.results.status === 'loading' && <Skeleton active paragraph={{ rows: 2 }} />}
          {favorites.results.status === 'error' && (
            <AlertBanner message={favorites.results.message} onRetry={favorites.results.onRetry} />
          )}
          {favorites.results.status === 'ready' &&
            (favorites.results.items.length ? (
              <HScroll>
                {favorites.results.items.map(({ provider, onOpen }) => (
                  <ProviderCard key={provider.id} provider={provider} onOpen={onOpen} compact />
                ))}
              </HScroll>
            ) : (
              <EmptyState Icon={SearchX} text="No pros near you offer these yet. New pros join every week." />
            ))}
        </section>
      )}
      {p.pros && (
        <section>
          <SectionHeader title="Pros near you" actionLabel="See all" onAction={p.pros.onSeeAll} />
          <HScroll>
            {p.pros.items.map(({ provider, onOpen }) => (
              <ProviderCard key={provider.id} provider={provider} onOpen={onOpen} compact />
            ))}
          </HScroll>
        </section>
      )}
    </div>
  );
};

export default CustomerHomeLayout;
