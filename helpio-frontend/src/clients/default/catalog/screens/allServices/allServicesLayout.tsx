import { PencilLine, SearchX } from 'lucide-react';
import { AlertBanner, Chip, EmptyState, LargeTitle, ListRow, ListSection, PageSkeleton, SearchField } from '@/components/ui';
import type { RowTint } from '@/components/ui';
import type { AllServicesLayoutProps, ServiceGroup } from '@/pages/catalog/screens/allServices/types/allServices.dto';

/** Each category's icon colour, so the long list reads as distinct groups (brand palette only) */
const TINTS: RowTint[] = ['indigo', 'sky', 'emerald', 'amber', 'violet'];

const Group = ({ group, tint }: { group: ServiceGroup; tint: RowTint }) => {
  const { Icon } = group;
  return (
    <ListSection
      title={
        <span className="flex items-center gap-1.5">
          <Icon size={14} />
          {group.name}
        </span>
      }
    >
      {group.services.map((service) => (
        <ListRow key={service.id} Icon={service.Icon} tint={tint} title={service.name} onClick={service.onSelect} />
      ))}
      <ListRow Icon={PencilLine} tint="slate" title={`Something else in ${group.name}`} onClick={group.onOther} />
    </ListSection>
  );
};

/** /services: every service by category (Settings-style lists); tap one to post a job for it. */
const AllServicesLayout = (p: AllServicesLayoutProps) => (
  <div className="flex flex-col gap-6">
    <LargeTitle title="All services" subtitle="Pick what you need. We set up the job, and pros nearby send quotes." />

    <div className="sticky -top-5 z-20 -mx-5 -mt-2 flex flex-col gap-2 bg-slate-100/95 px-5 pt-2 pb-2 backdrop-blur-xl">
      <SearchField value={p.query} onChange={p.onQueryChange} placeholder="Search, e.g. tap repair, AC service" ariaLabel="Search services" />
      {p.categories.length > 1 && (
        <div role="group" aria-label="Categories" className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5">
          {p.categories.map(({ value, label }) => (
            <Chip key={value} active={value === p.categoryId} onClick={() => p.onCategoryChange(value)}>
              {label}
            </Chip>
          ))}
        </div>
      )}
    </div>

    {p.groups.status === 'loading' && <PageSkeleton />}
    {p.groups.status === 'error' && <AlertBanner message={p.groups.message} onRetry={p.groups.onRetry} />}
    {p.groups.status === 'ready' &&
      (p.groups.items.length ? (
        <>
          {p.groups.items.map((group, index) => (
            <Group key={group.id} group={group} tint={TINTS[index % TINTS.length] ?? 'indigo'} />
          ))}
          <ListSection footer="We write up the job from your words and find pros for it.">
            <ListRow Icon={PencilLine} tint="violet" title="Can't find it? Describe your job" onClick={p.groups.onDescribe} />
          </ListSection>
        </>
      ) : (
        <EmptyState
          Icon={SearchX}
          title="No matching service"
          text="Describe your job in your own words instead."
          actionLabel="Describe your job"
          onAction={p.groups.onDescribe}
        />
      ))}
  </div>
);

export default AllServicesLayout;
