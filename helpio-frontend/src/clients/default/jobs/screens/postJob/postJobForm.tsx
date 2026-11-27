import { Button, Form, Input, InputNumber, Spin, Switch } from 'antd';
import { CircleCheck, LayoutGrid, LocateFixed, MapPin, Siren, Trash2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Suspense } from 'react';
import { LocationPickerMap, PhotoPicker } from '@/components/common';
import {
  ActionSheet,
  AlertBanner,
  BottomBar,
  Chip,
  ChipSelect,
  FormSection,
  LargeTitle,
  ListRow,
  ListSection,
  Notice,
  PageSkeleton,
  SearchField,
  Sheet,
} from '@/components/ui';
import { formatINR } from '@/lib/utils';
import type { PostJobLayoutProps } from '@/pages/jobs/screens/postJob/types/postJob.dto';
import PostJobReview from './postJobReview';

const DURATIONS = [
  { value: 60, label: '1 hr' },
  { value: 120, label: '2 hr' },
  { value: 240, label: 'Half day' },
  { value: 480, label: 'Full day' },
];

/** Tap to start from a common job */
const EXAMPLES = ['Kitchen tap leaking', 'AC not cooling', 'Fan not working', 'Deep clean my 2BHK', 'Fix a door lock'];

type Ready = Extract<PostJobLayoutProps, { status: 'ready' }>;

/** Step 1: one line in their own words; the assistant fills in the form from it */
const DescribeStep = (p: Ready) => (
  <div className="flex min-h-full flex-col gap-5">
    <LargeTitle title="What do you need?" subtitle="Describe it in your own words. We set up the job, and pros nearby send quotes." />
    {p.restored && (
      <Notice tone="kept" action={{ label: 'Start over', onPress: p.restored.onStartOver }}>
        We kept the job you started on this device.
      </Notice>
    )}
    {p.invitee && <Notice tone="brand">Once posted, {p.invitee} gets this job first.</Notice>}
    <div className="rounded-2xl bg-white px-4 py-3">
      <Input.TextArea
        autoFocus
        variant="borderless"
        autoSize={{ minRows: 4, maxRows: 8 }}
        maxLength={1000}
        value={p.describe.value}
        onChange={(e) => p.describe.onChange(e.target.value)}
        onPressEnter={(e) => {
          if (!e.shiftKey) {
            e.preventDefault();
            p.describe.onContinue();
          }
        }}
        placeholder="e.g. Kitchen tap leaking since yesterday, water on the floor"
        aria-label="Describe your job"
        disabled={p.describe.loading}
        className="!px-0 !text-body"
      />
    </div>
    <div className="flex flex-col gap-2">
      <div className="px-1 text-footnote font-medium text-slate-500">Or start from a common job</div>
      <div role="group" aria-label="Examples" className="flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <Chip key={example} onClick={() => p.describe.onChange(example)} disabled={p.describe.loading}>
            {example}
          </Chip>
        ))}
      </div>
    </div>
    <BottomBar>
      <Button type="primary" size="large" block loading={p.describe.loading} onClick={p.describe.onContinue}>
        {p.describe.loading ? 'Writing your job…' : 'Continue'}
      </Button>
      <button
        type="button"
        onClick={p.describe.onSkip}
        disabled={p.describe.loading}
        className="flex h-10 items-center justify-center text-subhead font-medium text-indigo-600 active:opacity-60 disabled:opacity-50"
      >
        Fill in the form myself
      </button>
    </BottomBar>
  </div>
);

/** The Category row. Form.Item passes the field's value and onChange to its child; the row ignores them (the
 * picker sheet sets the value) and shows the chosen category's name instead. */
const CategoryRow = ({ category, onOpen }: { category: { label: string; Icon: LucideIcon } | null; onOpen: () => void; value?: unknown }) => {
  const Icon = category?.Icon ?? LayoutGrid;
  return (
    <ListRow
      leading={
        <span className={`flex h-[30px] w-[30px] items-center justify-center rounded-lg text-white ${category ? 'bg-indigo-500' : 'bg-slate-300'}`}>
          <Icon size={17} strokeWidth={2.2} />
        </span>
      }
      title="Category"
      value={category?.label ?? 'Choose'}
      onClick={onOpen}
      chevron
    />
  );
};

/** "Where?": saved addresses, or the current location with a map, then the address rows */
const WhereSection = (p: Ready) => (
  <FormSection title="Where" footer="Pros see only your area and a rough distance until you hire one.">
    {p.addresses?.items.map((a) => (
      <ListRow key={a.id} title={a.label} selected={p.addresses?.selectedId === a.id} onClick={() => p.addresses?.onSelect(a.id)} />
    ))}
    {p.addresses && (
      <ListRow title="Somewhere else" selected={p.addresses.selectedId === null} onClick={() => p.addresses?.onSelect(null)} />
    )}
    {!p.addresses?.selectedId &&
      (p.map ? (
        <div className="ios-pad flex flex-col gap-2">
          {/* The map loads on demand: a placeholder of the same size meanwhile, not the whole page */}
          <Suspense fallback={<div className="h-[180px] animate-pulse rounded-xl bg-slate-100" />}>
            <LocationPickerMap point={p.map.point} onMove={p.map.onMove} />
          </Suspense>
          <div className="flex min-h-9 items-center gap-2 text-footnote">
            {p.map.filling ? (
              <span className="flex items-center gap-1.5 text-slate-500">
                <Spin size="small" /> Finding your address…
              </span>
            ) : p.map.filled ? (
              <span className="flex items-center gap-1.5 text-emerald-700">
                <CircleCheck size={14} /> Address filled in from the map
              </span>
            ) : (
              <span className="text-slate-500">Drag the map to put the pin on your home</span>
            )}
            <button
              type="button"
              onClick={p.location.onClear}
              className="-my-2 ml-auto shrink-0 py-2 font-semibold text-indigo-600 active:opacity-60"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <ListRow
          Icon={LocateFixed}
          title={p.location.locating ? 'Finding you…' : 'Use my current location'}
          subtitle={p.location.error ?? 'Shows a map and fills in pincode and area'}
          onClick={p.location.locating ? undefined : p.location.onLocate}
          trailing={p.location.locating ? <Spin size="small" /> : undefined}
        />
      ))}
    <div className="ios-split">
      <Form.Item
        name="pincode"
        label="Pincode"
        normalize={(value: string) => value.replace(/\D/g, '')}
        rules={[
          { required: true, message: 'Enter the pincode' },
          { pattern: /^[1-9]\d{5}$/, message: '6 digits' },
        ]}
      >
        <Input variant="borderless" inputMode="numeric" maxLength={6} autoComplete="postal-code" placeholder="560034" />
      </Form.Item>
      <Form.Item
        name="areaName"
        label="Area / locality"
        rules={[
          { required: true, whitespace: true, message: 'Enter the area' },
          { min: 2, max: 80, message: '2 to 80 characters' },
        ]}
      >
        <Input variant="borderless" maxLength={80} placeholder="Koramangala" />
      </Form.Item>
    </div>
    {p.askAddressLine ? (
      <Form.Item name="addressLine" label="Flat, building, street (only for the pro you hire)">
        <Input variant="borderless" maxLength={300} autoComplete="street-address" placeholder="Flat 4B, Sea View, 2nd Cross Road" />
      </Form.Item>
    ) : (
      p.savedAddressLine && <ListRow Icon={MapPin} tint="slate" title={p.savedAddressLine} subtitle="Shared only with the pro you hire" />
    )}
  </FormSection>
);

/** Step 2: check what was filled in, grouped like iOS Settings, then "Review & post" */
const DetailsStep = (p: Ready) => (
    <div className="flex min-h-full flex-col gap-6">
      {p.notice && (
        <Notice tone={p.notice.tone === 'kept' ? 'kept' : 'ai'} action={{ label: 'Start over', onPress: p.notice.onStartOver }}>
          {p.notice.text}
        </Notice>
      )}
      {p.invitee && <Notice tone="brand">Once posted, {p.invitee} gets this job first, and pros nearby can quote too.</Notice>}
      {p.mode === 'edit' && <Notice tone="info">Pros who already quoted will see the job was changed, so they can update their quote.</Notice>}

      <Form form={p.form} layout="vertical" requiredMark={false} initialValues={p.initialValues} onValuesChange={p.onValuesChange} className="flex flex-col gap-6">
        <FormSection title="What needs doing">
          <Form.Item
            name="categoryId"
            rules={[{ required: true, message: 'Pick a category' }]}
            className="!p-0 [&_.ant-form-item-explain]:px-4 [&_.ant-form-item-explain]:pb-2"
          >
            <CategoryRow category={p.category} onOpen={p.categoryPicker.onOpen} />
          </Form.Item>
          <Form.Item name="description" label="Details" rules={[{ required: true, whitespace: true, message: 'Describe the job so pros can quote' }]}>
            <Input.TextArea
              variant="borderless"
              autoSize={{ minRows: 3, maxRows: 8 }}
              maxLength={2000}
              placeholder="What's wrong, since when, brand or size if you know it"
            />
          </Form.Item>
          <Form.Item name="title" label="Title" rules={[{ min: 3, max: 120, message: 'Use 3 to 120 characters' }]}>
            <Input variant="borderless" maxLength={120} placeholder="We'll make one from the details" />
          </Form.Item>
        </FormSection>

        <WhereSection {...p} />

        <FormSection title="When" footer="Leave the day empty if you're flexible.">
          <Form.Item name="whenDay" label="Day">
            <ChipSelect options={p.when.dayOptions} ariaLabel="Day" allowClear />
          </Form.Item>
          {p.when.showDate && (
            <Form.Item name="whenDate" label="Date" rules={[{ required: true, message: 'Pick a date' }]}>
              <Input variant="borderless" type="date" min={p.when.minDate} />
            </Form.Item>
          )}
          {p.when.showSlots && (
            <Form.Item name="whenSlot" label="Time of day">
              <ChipSelect options={p.when.slotOptions} ariaLabel="Time of day" />
            </Form.Item>
          )}
          <Form.Item name="durationMins" label="Roughly how long?">
            <ChipSelect options={DURATIONS} ariaLabel="Duration" allowClear />
          </Form.Item>
          <ListRow
            Icon={Siren}
            tint="red"
            title="Emergency"
            subtitle="Needs help right away"
            trailing={
              <Form.Item name="isEmergency" valuePropName="checked" noStyle>
                <Switch aria-label="Emergency job" />
              </Form.Item>
            }
          />
        </FormSection>

        <FormSection title="Budget" footer="Optional. Pros can quote above or below it.">
          <Form.Item name="budget" label="Your budget" rules={[{ type: 'number', min: 100, max: 1_000_000, message: 'Between ₹100 and ₹10,00,000' }]}>
            <InputNumber variant="borderless" step={100} prefix="₹" placeholder="800" className="!w-full" inputMode="numeric" />
          </Form.Item>
          <div role="group" aria-label="Quick budget" className="ios-pad flex flex-wrap gap-2">
            {p.budget.presets.map((amount) => (
              <Chip key={amount} active={p.budget.value === amount} onClick={() => p.budget.onPick(amount)}>
                {formatINR(amount)}
              </Chip>
            ))}
            <Chip active={p.budget.value === null} onClick={() => p.budget.onPick(null)}>
              Let pros quote
            </Chip>
          </div>
        </FormSection>

        <FormSection title="Photos" footer="Up to 6 photos or short videos (10 MB each). They help pros quote accurately.">
          <div className="ios-pad">
            <PhotoPicker {...p.photos} />
          </div>
        </FormSection>
      </Form>

      {p.deleteDraft && (
        <ListSection>
          <ListRow Icon={Trash2} title="Delete draft" destructive onClick={p.deleteDraft.onAsk} disabled={p.saving !== null} />
        </ListSection>
      )}

      <BottomBar note={p.error && <AlertBanner message={p.error} />}>
        {p.mode === 'edit' ? (
          <div className="grid grid-cols-[1fr_2fr] gap-3">
            <Button size="large" onClick={p.onCancel} disabled={p.saving !== null}>
              Cancel
            </Button>
            <Button type="primary" size="large" onClick={p.onPost} loading={p.saving === 'post'}>
              Save changes
            </Button>
          </div>
        ) : (
          <Button type="primary" size="large" block onClick={p.onPost} loading={p.saving === 'post'} disabled={p.saving !== null && p.saving !== 'post'}>
            Review & post
          </Button>
        )}
      </BottomBar>

      <Sheet
        open={p.categoryPicker.open}
        onClose={p.categoryPicker.onClose}
        title="Category"
        trailing={{ label: 'Done', onPress: p.categoryPicker.onClose }}
        tall
      >
        <div className="flex flex-col gap-4">
          <SearchField
            value={p.categoryPicker.query}
            onChange={p.categoryPicker.onQueryChange}
            placeholder="Search, e.g. tap, AC, cleaning"
            ariaLabel="Search categories"
          />
          {p.categoryPicker.items.length ? (
            <ListSection>
              {p.categoryPicker.items.map((item) => (
                <ListRow key={item.value} Icon={item.Icon} title={item.label} selected={item.selected} onClick={item.onSelect} />
              ))}
            </ListSection>
          ) : (
            <div className="py-10 text-center text-subhead text-slate-500">No category matches. Pick the closest one.</div>
          )}
        </div>
      </Sheet>

      {p.deleteDraft && (
        <ActionSheet
          open={p.deleteDraft.confirming}
          onClose={p.deleteDraft.onCancel}
          title="Delete this draft?"
          message="Its details and photos are removed."
          actions={[{ label: 'Delete draft', destructive: true, onPress: p.deleteDraft.onConfirm }]}
        />
      )}
    </div>
);

/** /jobs/new: describe the job in a few words, then check what was filled in (what, where, when) and post. */
const PostJobForm = (p: PostJobLayoutProps) => {
  if (p.status === 'loading') return <PageSkeleton />;
  if (p.status === 'error') return <AlertBanner message={p.message} onRetry={p.onRetry} />;

  return (
    <>
      {p.step === 'describe' && <DescribeStep {...p} />}
      {/* Kept mounted while describing: the form's values live in it */}
      <div className={p.step === 'describe' ? 'hidden' : 'min-h-full'}>
        <DetailsStep {...p} />
      </div>
      <PostJobReview {...p.review} />
    </>
  );
};

export default PostJobForm;
