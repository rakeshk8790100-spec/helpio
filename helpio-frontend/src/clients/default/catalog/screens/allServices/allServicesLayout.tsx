import { ArrowRight, BadgeCheck, Clock3, PencilLine, Search, SearchX, ShieldCheck } from 'lucide-react';
import { AlertBanner, Chip, EmptyState, PageSkeleton } from '@/components/ui';
import type { AllServicesLayoutProps, ServiceGroup } from '@/pages/catalog/screens/allServices/types/allServices.dto';

/** Each category gets its own soft colour, so the long list reads as distinct sections (brand palette only) */
const TONES = [
  { panel: 'bg-indigo-50', icon: 'bg-indigo-600 text-white', tile: 'bg-indigo-50 text-indigo-600', art: 'text-indigo-200' },
  { panel: 'bg-sky-50', icon: 'bg-sky-500 text-white', tile: 'bg-sky-50 text-sky-600', art: 'text-sky-200' },
  { panel: 'bg-emerald-50', icon: 'bg-emerald-500 text-white', tile: 'bg-emerald-50 text-emerald-600', art: 'text-emerald-200' },
  { panel: 'bg-amber-50', icon: 'bg-amber-500 text-white', tile: 'bg-amber-50 text-amber-600', art: 'text-amber-200' },
  { panel: 'bg-violet-50', icon: 'bg-violet-500 text-white', tile: 'bg-violet-50 text-violet-600', art: 'text-violet-200' },
];

const TRUST = [
  { Icon: BadgeCheck, label: 'Verified pros' },
  { Icon: Clock3, label: 'Quotes in minutes' },
  { Icon: ShieldCheck, label: 'Pay after approval' },
];

const Group = ({ group, tone }: { group: ServiceGroup; tone: (typeof TONES)[number] }) => {
  const { Icon } = group;
  return (
    <section aria-labelledby={`services-${group.id}`} className="flex flex-col gap-3">
      {/* Illustrated header: the category's icon, large and faded, as artwork */}
      <div className={`relative flex items-center gap-3 overflow-hidden rounded-2xl p-4 ${tone.panel}`}>
        <Icon aria-hidden size={96} strokeWidth={1.25} className={`pointer-events-none absolute -right-3 -bottom-5 ${tone.art}`} />
        <span className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm ${tone.icon}`}>
          <Icon size={22} />
        </span>
        <div className="relative min-w-0">
          <h2 id={`services-${group.id}`} className="text-lg font-bold tracking-normal text-slate-900">
            {group.name}
          </h2>
          <div className="text-xs text-slate-600">
            {group.services.length} service{group.services.length === 1 ? '' : 's'} · pros near you
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {group.services.map((service) => {
          const { Icon: ServiceIcon } = service;
          return (
            <button
              key={service.id}
              type="button"
              onClick={service.onSelect}
              className="flex min-h-28 flex-col items-start gap-2 rounded-2xl border border-slate-100 bg-white p-3 text-left shadow-sm transition active:scale-[.98]"
            >
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone.tile}`}>
                <ServiceIcon size={20} />
              </span>
              <span className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900">{service.name}</span>
              <span className="mt-auto flex items-center gap-1 text-[11px] font-medium text-indigo-600">
                Get quotes <ArrowRight size={12} />
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={group.onOther}
          className="flex min-h-28 flex-col items-start gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3 text-left transition active:scale-[.98]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-500">
            <PencilLine size={20} />
          </span>
          <span className="line-clamp-2 text-sm font-semibold leading-snug text-slate-700">Something else?</span>
          <span className="mt-auto text-[11px] text-slate-500">Describe your {group.name.toLowerCase()} job</span>
        </button>
      </div>
    </section>
  );
};

/** /services: every service by category, as picture tiles; tap one to post a job for it. */
const AllServicesLayout = (p: AllServicesLayoutProps) => (
  <div className="flex flex-col gap-6">
    {/* Hero: the one gradient card on this screen */}
    <section className="flex flex-col gap-4 rounded-2xl bg-linear-to-br from-indigo-500 to-violet-500 p-5 text-white shadow-lg shadow-indigo-500/25">
      <div>
        <h1 className="text-xl font-bold tracking-normal text-white">What do you need help with?</h1>
        <div className="mt-1 text-sm text-indigo-100">Pick a service. We set up the job, and pros nearby send you quotes.</div>
      </div>
      <label className="flex h-12 items-center gap-2 rounded-xl bg-white px-4 shadow-sm">
        <Search size={18} className="text-slate-400" />
        <input
          type="search"
          value={p.query}
          onChange={(e) => p.onQueryChange(e.target.value)}
          placeholder="Search e.g. tap repair, AC service…"
          aria-label="Search services"
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
        />
      </label>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        {TRUST.map(({ Icon, label }) => (
          <span key={label} className="flex items-center gap-1 text-[11px] font-medium text-indigo-50">
            <Icon size={13} />
            {label}
          </span>
        ))}
      </div>
    </section>

    {p.categories.length > 1 && (
      <div className="sticky -top-5 z-20 -mx-5 bg-white px-5 py-2">
        <div role="group" aria-label="Categories" className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5">
          {p.categories.map(({ value, label, Icon }) => (
            <Chip key={value} active={value === p.categoryId} onClick={() => p.onCategoryChange(value)} icon={Icon && <Icon size={14} />}>
              {label}
            </Chip>
          ))}
        </div>
      </div>
    )}

    {p.groups.status === 'loading' && <PageSkeleton />}
    {p.groups.status === 'error' && <AlertBanner message={p.groups.message} onRetry={p.groups.onRetry} />}
    {p.groups.status === 'ready' &&
      (p.groups.items.length ? (
        <div className="flex flex-col gap-8">
          {p.groups.items.map((group, index) => (
            <Group key={group.id} group={group} tone={TONES[index % TONES.length] ?? TONES[0]!} />
          ))}
        </div>
      ) : (
        <EmptyState
          Icon={SearchX}
          text="No service matches that. Describe your job in your own words instead."
          actionLabel="Describe your job"
          onAction={p.groups.onDescribe}
        />
      ))}

    {p.groups.status === 'ready' && p.groups.items.length > 0 && (
      <section className="flex flex-col items-start gap-3 rounded-2xl bg-slate-900 p-5 text-white">
        <div>
          <h2 className="text-base font-semibold tracking-normal text-white">Can't find your service?</h2>
          <div className="mt-1 text-sm text-slate-300">Tell us in your own words. We'll write up the job and find pros for it.</div>
        </div>
        <button
          type="button"
          onClick={p.groups.onDescribe}
          className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 active:scale-95"
        >
          Describe your job <ArrowRight size={16} />
        </button>
      </section>
    )}
  </div>
);

export default AllServicesLayout;
