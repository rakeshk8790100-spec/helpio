import { Alert, Button, Form, Input, InputNumber, Popconfirm, Select, Spin, Switch } from 'antd';
import {
  ArrowRight,
  CalendarClock,
  Camera,
  CircleCheck,
  ClipboardList,
  History,
  LocateFixed,
  MapPin,
  Send,
  Siren,
  Sparkles,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Suspense } from 'react';
import { LocationPickerMap, PhotoPicker } from '@/components/common';
import { AlertBanner, Chip, ChipSelect, PageSkeleton } from '@/components/ui';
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

const TITLES = { new: 'Check and post', draft: 'Finish your job', edit: 'Edit job' };

const NOTICE_TONES = {
  kept: { box: 'bg-emerald-50 text-emerald-900', icon: 'text-emerald-600', action: 'text-emerald-700', Icon: History },
  ai: { box: 'bg-violet-50 text-violet-900', icon: 'text-violet-600', action: 'text-violet-700', Icon: Sparkles },
  keywords: { box: 'bg-violet-50 text-violet-900', icon: 'text-violet-600', action: 'text-violet-700', Icon: Sparkles },
};

/** A numbered form section: step badge, icon, title and an optional one-line hint */
const Card = ({ step, Icon, title, hint, children }: { step: number; Icon: LucideIcon; title: string; hint?: string; children: React.ReactNode }) => (
  <section aria-labelledby={`post-step-${step}`} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
    <div className="flex items-start gap-3">
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        <Icon size={18} />
        <span className="absolute -top-1.5 -left-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
          {step}
        </span>
      </span>
      <div className="min-w-0">
        <h2 id={`post-step-${step}`} className="text-base font-semibold tracking-normal text-slate-900">
          {title}
        </h2>
        {hint && <div className="mt-0.5 text-xs text-slate-500">{hint}</div>}
      </div>
    </div>
    <div className="mt-4">{children}</div>
  </section>
);

const RestoredNote = ({ onStartOver }: { onStartOver: () => void }) => (
  <div role="status" className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900">
    <History size={16} className="mt-0.5 shrink-0 text-emerald-600" />
    <span className="min-w-0 flex-1">We kept the job you started on this device.</span>
    <button type="button" onClick={onStartOver} className="shrink-0 text-xs font-semibold text-emerald-700 active:scale-95">
      Start over
    </button>
  </div>
);

const InviteeNote = ({ name }: { name: string }) => (
  <div role="status" className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2.5 text-sm text-indigo-900">
    <Send size={16} className="shrink-0 text-indigo-600" />
    Once posted, {name} gets this job first, and pros nearby can quote too.
  </div>
);

/** /jobs/new: describe the job in a few words, then check what was filled in (what, where, when) and post. */
const PostJobForm = (p: PostJobLayoutProps) => {
  if (p.status === 'loading') return <PageSkeleton />;
  if (p.status === 'error') return <AlertBanner message={p.message} onRetry={p.onRetry} />;

  const notice = p.notice && NOTICE_TONES[p.notice.tone];
  const NoticeIcon = notice?.Icon;
  const busy = p.saving !== null;

  return (
    <>
      {p.step === 'describe' && (
        <div className="flex flex-col gap-5">
          <div>
            <h1 className="text-xl font-bold tracking-normal text-slate-900">What do you need help with?</h1>
            <div className="mt-1 text-sm text-slate-600">
              Describe it in your own words. We fill in the job for you to check, then pros nearby send quotes.
            </div>
          </div>
          {p.restored && <RestoredNote onStartOver={p.restored.onStartOver} />}
          {p.invitee && <InviteeNote name={p.invitee} />}
          <Input.TextArea
            autoFocus
            rows={4}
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
          />
          <div role="group" aria-label="Examples" className="flex flex-wrap gap-2">
            {EXAMPLES.map((example) => (
              <Chip key={example} onClick={() => p.describe.onChange(example)} disabled={p.describe.loading}>
                {example}
              </Chip>
            ))}
          </div>
          <Button type="primary" size="large" block loading={p.describe.loading} onClick={p.describe.onContinue}>
            {p.describe.loading ? 'Writing your job…' : 'Continue'}
            {!p.describe.loading && <ArrowRight size={16} />}
          </Button>
          <button
            type="button"
            onClick={p.describe.onSkip}
            disabled={p.describe.loading}
            className="self-center rounded-lg px-3 py-2 text-sm font-medium text-slate-600 active:scale-95 disabled:opacity-50"
          >
            Fill in the form myself
          </button>
        </div>
      )}

      <div className={p.step === 'describe' ? 'hidden' : 'flex flex-col gap-4'}>
        <div>
          <h1 className="text-xl font-bold tracking-normal text-slate-900">{TITLES[p.mode]}</h1>
          <div className="mt-1 text-sm text-slate-600">
            {p.mode === 'edit'
              ? 'Pros who already quoted will see the job was changed, so they can update their quote.'
              : 'Pros nearby send quotes. You pay only after you approve the work.'}
          </div>
        </div>

        {p.notice && notice && NoticeIcon && (
          <div role="status" className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm ${notice.box}`}>
            <NoticeIcon size={16} className={`mt-0.5 shrink-0 ${notice.icon}`} />
            <span className="min-w-0 flex-1">{p.notice.text}</span>
            <button type="button" onClick={p.notice.onStartOver} className={`shrink-0 text-xs font-semibold active:scale-95 ${notice.action}`}>
              Start over
            </button>
          </div>
        )}

        {p.invitee && <InviteeNote name={p.invitee} />}

        <Form
          form={p.form}
          layout="vertical"
          requiredMark="optional"
          initialValues={p.initialValues}
          onValuesChange={p.onValuesChange}
          className="flex flex-col gap-4"
        >
          <Card step={1} Icon={ClipboardList} title="What needs doing?" hint="Say what's wrong, since when, and the brand or size if you know.">
            <Form.Item name="categoryId" label="Category" rules={[{ required: true, message: 'Pick a category' }]}>
              <Select
                size="large"
                placeholder="Search or pick a category"
                aria-label="Category"
                showSearch={{ optionFilterProp: 'label' }}
                options={p.categories.map(({ value, label }) => ({ value, label }))}
                optionRender={(option) => {
                  const Icon = p.categories.find((c) => c.value === option.value)?.Icon;
                  return (
                    <span className="flex items-center gap-2.5 py-0.5">
                      {Icon && (
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                          <Icon size={15} />
                        </span>
                      )}
                      {option.label}
                    </span>
                  );
                }}
                labelRender={(selected) => {
                  const Icon = p.categories.find((c) => c.value === selected.value)?.Icon;
                  return (
                    <span className="flex items-center gap-2">
                      {Icon && <Icon size={16} className="text-indigo-600" />}
                      {selected.label}
                    </span>
                  );
                }}
                notFoundContent={<div className="px-2 py-3 text-sm text-slate-500">No category matches. Pick the closest one.</div>}
              />
            </Form.Item>
            <Form.Item
              name="description"
              label="Details"
              rules={[{ required: true, whitespace: true, message: 'Describe the job so pros can quote' }]}
            >
              <Input.TextArea rows={4} maxLength={2000} showCount placeholder="e.g. Kitchen sink tap leaks when turned on, started 2 days ago." />
            </Form.Item>
            <Form.Item name="title" label="Title" rules={[{ min: 3, max: 120, message: 'Use 3 to 120 characters' }]} className="!mb-0">
              <Input size="large" maxLength={120} placeholder="We'll make one from the details" />
            </Form.Item>
          </Card>

          <Card step={2} Icon={MapPin} title="Where?" hint="Pros only see your area and a rough distance until you hire one.">
            {p.addresses && (
              <div role="group" aria-label="Saved addresses" className="mb-3 flex flex-wrap gap-2">
                {p.addresses.items.map((a) => (
                  <Chip key={a.id} active={p.addresses?.selectedId === a.id} onClick={() => p.addresses?.onSelect(a.id)}>
                    {a.label}
                  </Chip>
                ))}
                <Chip active={p.addresses.selectedId === null} onClick={() => p.addresses?.onSelect(null)}>
                  Somewhere else
                </Chip>
              </div>
            )}
            {!p.addresses?.selectedId &&
              (p.map ? (
                <div className="mb-4 flex flex-col gap-2">
                  {/* The map loads on demand: a placeholder of the same size meanwhile, not the whole page */}
                  <Suspense fallback={<div className="h-[180px] animate-pulse rounded-xl bg-slate-100" />}>
                    <LocationPickerMap point={p.map.point} onMove={p.map.onMove} />
                  </Suspense>
                  <div className="flex items-center gap-2 text-xs">
                    {p.map.filling ? (
                      <span className="flex items-center gap-1.5 text-slate-500">
                        <Spin size="small" /> Finding your address…
                      </span>
                    ) : p.map.filled ? (
                      <span className="flex items-center gap-1.5 text-emerald-700">
                        <CircleCheck size={14} /> Address filled from the map. Check it below.
                      </span>
                    ) : (
                      <span className="text-slate-500">Drag the map to put the pin on your home.</span>
                    )}
                    <button type="button" onClick={p.location.onClear} className="ml-auto shrink-0 font-semibold text-slate-600 active:scale-95">
                      Remove
                    </button>
                  </div>
                  {p.map.filled && !p.map.filling && (
                    <div className="text-[11px] text-slate-400">Drag the map to adjust. Pros see only the area until you hire.</div>
                  )}
                </div>
              ) : (
                <div className="mb-4 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={p.location.onLocate}
                    disabled={p.location.locating}
                    className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50 p-3 text-left transition active:scale-[.98] disabled:opacity-70"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                      {p.location.locating ? <Spin size="small" /> : <LocateFixed size={18} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-indigo-900">
                        {p.location.locating ? 'Finding you…' : 'Use my current location'}
                      </span>
                      <span className="block text-xs text-indigo-700">Shows a map and fills in pincode and area</span>
                    </span>
                  </button>
                  {p.location.error && <Alert type="warning" showIcon title={p.location.error} />}
                  <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    <span className="h-px flex-1 bg-slate-100" />
                    or enter it yourself
                    <span className="h-px flex-1 bg-slate-100" />
                  </div>
                </div>
              ))}
            <div className="grid grid-cols-[2fr_3fr] gap-3">
              <Form.Item
                name="pincode"
                label="Pincode"
                normalize={(value: string) => value.replace(/\D/g, '')}
                rules={[
                  { required: true, message: 'Enter the pincode' },
                  { pattern: /^[1-9]\d{5}$/, message: 'Enter a 6-digit pincode' },
                ]}
                className="!mb-0"
              >
                <Input size="large" inputMode="numeric" maxLength={6} autoComplete="postal-code" placeholder="560034" />
              </Form.Item>
              <Form.Item
                name="areaName"
                label="Area / locality"
                rules={[
                  { required: true, whitespace: true, message: 'Enter the area or locality' },
                  { min: 2, max: 80, message: 'Use 2 to 80 characters' },
                ]}
                className="!mb-0"
              >
                <Input size="large" prefix={<MapPin size={14} className="text-slate-400" />} maxLength={80} placeholder="Koramangala" />
              </Form.Item>
            </div>
            {p.askAddressLine ? (
              <Form.Item name="addressLine" label="Flat, building, street" className="!mb-0 !mt-4" extra="Shared only with the pro you hire.">
                <Input size="large" maxLength={300} autoComplete="street-address" placeholder="Flat 4B, Sea View, 2nd Cross Road" />
              </Form.Item>
            ) : (
              p.savedAddressLine && (
                <div className="mt-3 text-xs text-slate-500">
                  {p.savedAddressLine} · shared only with the pro you hire.
                </div>
              )
            )}
          </Card>

          <Card step={3} Icon={CalendarClock} title="When?" hint="Leave the day empty if you're flexible.">
            <Form.Item name="whenDay" label="Day">
              <ChipSelect options={p.when.dayOptions} ariaLabel="Day" allowClear />
            </Form.Item>
            {p.when.showDate && (
              <Form.Item name="whenDate" label="Date" rules={[{ required: true, message: 'Pick a date' }]}>
                <Input size="large" type="date" min={p.when.minDate} />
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
            <div className="flex items-center justify-between rounded-xl bg-red-50 px-3 py-2.5">
              <span className="flex items-center gap-2 text-sm font-medium text-red-700">
                <Siren size={16} />
                Emergency: needs help right away
              </span>
              <Form.Item name="isEmergency" valuePropName="checked" className="!mb-0">
                <Switch aria-label="Emergency job" />
              </Form.Item>
            </div>
          </Card>

          <Card step={4} Icon={Wallet} title="Budget" hint="Optional. Pros can quote above or below it.">
            <Form.Item
              name="budget"
              label="Your budget"
              rules={[{ type: 'number', min: 100, max: 1_000_000, message: 'Between ₹100 and ₹10,00,000' }]}
              className="!mb-3"
            >
              <InputNumber size="large" step={100} prefix="₹" placeholder="800" className="!w-full" />
            </Form.Item>
            <div role="group" aria-label="Quick budget" className="flex flex-wrap gap-2">
              {p.budget.presets.map((amount) => (
                <Chip key={amount} active={p.budget.value === amount} onClick={() => p.budget.onPick(amount)}>
                  {formatINR(amount)}
                </Chip>
              ))}
              <Chip active={p.budget.value === null} onClick={() => p.budget.onPick(null)}>
                Let pros quote
              </Chip>
            </div>
          </Card>

          <Card step={5} Icon={Camera} title="Photos" hint="Up to 6 photos or short videos (10 MB each). They help pros quote accurately.">
            <PhotoPicker {...p.photos} />
          </Card>
        </Form>

        {p.onDeleteDraft && (
          <Popconfirm
            title="Delete this draft?"
            description="Its details and photos are removed."
            okText="Delete"
            okButtonProps={{ danger: true }}
            cancelText="Keep"
            onConfirm={p.onDeleteDraft}
          >
            <Button type="text" danger loading={p.saving === 'delete'} disabled={busy && p.saving !== 'delete'} className="self-center">
              Delete draft
            </Button>
          </Popconfirm>
        )}

        {/* Always in reach while scrolling the form */}
        <div className="sticky -bottom-5 z-20 -mx-5 flex flex-col gap-2 border-t border-slate-100 bg-white/95 px-5 py-3 backdrop-blur">
          {p.error && <Alert type="error" showIcon title={p.error} />}
          <div className="grid grid-cols-[1fr_2fr] gap-3">
            {p.mode === 'edit' ? (
              <Button size="large" onClick={p.onCancel} disabled={busy}>
                Cancel
              </Button>
            ) : (
              <Button size="large" onClick={p.onSaveDraft} loading={p.saving === 'draft'} disabled={busy && p.saving !== 'draft'}>
                Save draft
              </Button>
            )}
            <Button type="primary" size="large" onClick={p.onPost} loading={p.saving === 'post'} disabled={busy && p.saving !== 'post'}>
              {p.mode === 'edit' ? 'Save changes' : 'Post job'}
              {p.mode !== 'edit' && p.saving !== 'post' && <ArrowRight size={16} />}
            </Button>
          </div>
        </div>
      </div>

      <PostJobReview {...p.review} />
    </>
  );
};

export default PostJobForm;
