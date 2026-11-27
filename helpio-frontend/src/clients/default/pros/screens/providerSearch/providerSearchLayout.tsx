import { Button, Input, Skeleton } from 'antd';
import { LocateFixed, MapPin, MapPinned, UsersRound } from 'lucide-react';
import { ProviderCard } from '@/components/common';
import { AlertBanner, Chip, EmptyState, LargeTitle, ListRow, ListSection, SearchField, Sheet } from '@/components/ui';
import type { ProviderSearchLayoutProps } from '@/pages/pros/screens/providerSearch/types/providerSearch.dto';

/** /search: find pros who serve your place by skill or category, then open a profile. */
const ProviderSearchLayout = (p: ProviderSearchLayoutProps) => {
  const placeLabel = p.places.find((option) => option.value === p.place)?.label;
  return (
    <div className="flex flex-col gap-5">
      <LargeTitle title="Find a pro" subtitle="Verified pros who work in your area." />

      {/* Search, place and categories stay in reach while scrolling */}
      <div className="sticky -top-5 z-20 -mx-5 -mt-1 flex flex-col gap-2 bg-slate-100/95 px-5 py-2 backdrop-blur-xl">
        <SearchField value={p.query} onChange={p.onQueryChange} placeholder="Plumber, AC repair, painting…" ariaLabel="Search pros by skill" />
        {p.places.length > 0 && placeLabel && (
          <button
            type="button"
            onClick={p.placeSheet.onOpen}
            className="-my-1 flex min-h-9 items-center gap-1.5 self-start py-1 text-subhead active:opacity-60"
          >
            <MapPin size={15} className="text-indigo-600" />
            <span className="text-slate-500">Near</span>
            <span className="font-semibold text-indigo-600">{p.locating ? 'Finding you…' : placeLabel}</span>
          </button>
        )}
        <div className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5">
          {p.categories.map((c) => (
            <Chip key={c.value} active={c.value === p.categoryId} onClick={() => p.onCategoryChange(c.value)}>
              {c.label}
            </Chip>
          ))}
        </div>
      </div>

      {p.needsLocation && (
        <section className="flex flex-col items-center gap-3 rounded-3xl bg-white p-5 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <MapPinned size={26} />
          </span>
          <div className="text-headline text-slate-900">Where do you need help?</div>
          <div className="-mt-2 text-subhead text-slate-500">We only show pros who travel to your area.</div>
          {p.needsLocation.error && <div className="text-footnote text-red-600">{p.needsLocation.error}</div>}
          <Button type="primary" size="large" block icon={<LocateFixed size={18} />} loading={p.locating} onClick={p.needsLocation.onUseCurrent}>
            Use my location
          </Button>
          {p.needsLocation.onAddAddress && (
            <Button size="large" block onClick={p.needsLocation.onAddAddress}>
              Add an address
            </Button>
          )}
          {p.needsLocation.onPincode && (
            <Input.Search
              size="large"
              inputMode="numeric"
              maxLength={6}
              autoComplete="postal-code"
              placeholder="Or enter your pincode"
              enterButton="Go"
              aria-label="Pincode"
              onSearch={p.needsLocation.onPincode}
            />
          )}
        </section>
      )}

      {p.results?.status === 'loading' && <Skeleton active avatar paragraph={{ rows: 3 }} />}
      {p.results?.status === 'error' && <AlertBanner message={p.results.message} onRetry={p.results.onRetry} />}
      {p.results?.status === 'ready' &&
        (p.results.items.length ? (
          <div className="flex flex-col gap-3">
            <div role="status" className="px-1 text-footnote font-medium text-slate-500 uppercase">
              {p.results.total} pro{p.results.total === 1 ? '' : 's'}
              {p.results.near ? ` serving ${p.results.near}` : ' near you'}
            </div>
            {p.results.items.map(({ provider, onOpen }) => (
              <ProviderCard key={provider.id} provider={provider} onOpen={onOpen} />
            ))}
            {p.results.hasMore && (
              <Button size="large" block loading={p.results.loadingMore} onClick={p.results.onLoadMore}>
                Show more pros
              </Button>
            )}
          </div>
        ) : (
          <EmptyState
            Icon={UsersRound}
            title="No pros here yet"
            text="Post a job and pros nearby will send you quotes."
            actionLabel="Post a job"
            onAction={p.results.onPostJob}
          />
        ))}

      <Sheet open={p.placeSheet.open} onClose={p.placeSheet.onClose} title="Search near" trailing={{ label: 'Done', onPress: p.placeSheet.onClose }}>
        <ListSection>
          {p.places.map((option) => (
            <ListRow key={option.value} title={option.label} selected={option.value === p.place} onClick={() => p.onPlaceChange(option.value)} />
          ))}
        </ListSection>
      </Sheet>
    </div>
  );
};

export default ProviderSearchLayout;
