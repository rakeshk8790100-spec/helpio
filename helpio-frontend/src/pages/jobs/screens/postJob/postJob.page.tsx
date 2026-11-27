import { App, Form } from 'antd';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useBlocker, useNavigate, useSearchParams } from 'react-router-dom';
import { PostJobForm } from '@/clients';
import { useGetSkillCatalogQuery, useGetAddressesQuery } from '@/common/CommonApi';
import { JobStatus, LoginReason } from '@/common/CommonEnum';
import { ADDRESS_LABEL } from '@/common/CommonLabels';
import { categoryIcon } from '@/components/common';
import type { ChipOption } from '@/components/ui';
import SuspenseWrapper from '@/components/wrapper/SuspenseWrapper';
import { RouterKeys, toPath } from '@/config/router/RouterKeys';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { useRequireLogin } from '@/hooks/useRequireLogin';
import { apiErrorMessage } from '@/lib/apiError';
import { clearGuestJobDraft, listGuestPhotos, loadGuestJobDraft, saveGuestJobDraft } from '@/lib/guestJobDraft';
import type { GuestJobDraft } from '@/lib/guestJobDraft';
import { JOB_MEDIA } from '@/lib/media';
import { formatINR } from '@/lib/utils';
import { useDeleteJobMutation, useGetJobQuery, useInviteProviderMutation } from '@/pages/jobs/jobs.api';
import { useGetProviderQuery } from '@/pages/pros/pros.api';
import { useScreen } from '@/pages/main/screen.context';
import { useAppSelector } from '@/redux';
import { selectCurrentUser } from '@/redux/authSlice';
import { useAssistJobMutation, useCreateJobMutation, useLazyReverseGeocodeQuery, useUpdateJobMutation } from './postJob.api';
import { SLOTS, SLOT_LABELS, addDays, fromDraft, fromSuggestion, localDay, slotsLeftToday, toSchedule } from './postJob.helpers';
import { useJobPhotos } from './postJob.photos';
import type { PostJobFormValues, PostJobLayoutProps, PostJobMode, JobInput } from './types/postJob.dto';
import { WhenDay, WhenSlot } from './types/postJob.enum';

const DAY_LABELS: Record<WhenDay, string> = {
  [WhenDay.ASAP]: 'As soon as possible',
  [WhenDay.TODAY]: 'Today',
  [WhenDay.TOMORROW]: 'Tomorrow',
  [WhenDay.DATE]: 'On',
};
/** Quick budget picks on the form, in ₹ */
const BUDGET_PRESETS = [500, 1000, 2000, 5000];
const DURATION_LABELS: Record<number, string> = { 60: 'About 1 hour', 120: 'About 2 hours', 240: 'Half a day', 480: 'A full day' };

/** The job typed on this device before logging in, if it belongs to this visit (a new `?describe=`, `?invite=` or
 * `?category=` starts a different job, so the stored one is dropped) */
const storedJob = (params: URLSearchParams, describe: string): GuestJobDraft<PostJobFormValues> | null => {
  const stored = loadGuestJobDraft<PostJobFormValues>();
  if (!stored) return null;
  const invite = params.get('invite');
  const category = params.get('category');
  const sameJob =
    (!describe || describe === stored.describeText) &&
    (!invite || invite === stored.invite) &&
    (!category || category === stored.category);
  if (sameJob) return stored;
  void clearGuestJobDraft();
  return null;
};

/**
 * /jobs/new: post a custom job, continue a draft, or change a posted job until a pro is hired (`?job=<id>`;
 * `?draft=` still works). A new job starts with one line ("kitchen tap leaking"), from `?describe=` or typed here;
 * the assistant fills in the form from it to check and post. `?category=`, `?emergency=1` and `?invite=<pro id>`
 * prefill too. Photos need a saved job, so adding the first one saves a draft; a saved draft's id goes into the URL.
 *
 * Guests fill in everything too; the job (and its photos) is kept on this device as they type, and logging in is
 * asked only after "Review your job" → Post, in a popup, after which the job is posted straight away.
 */
const usePostJob = (onRestart: () => void): PostJobLayoutProps => {
  const navigate = useNavigate();
  const { message, modal } = App.useApp();
  const user = useAppSelector(selectCurrentUser);
  const isGuest = !user;
  const requireLogin = useRequireLogin();
  const [params, setParams] = useSearchParams();
  // Read once: later saves change the URL, but the form never reloads under the customer.
  // A saved draft (`?job=`) is the customer's own; a guest starts a new job.
  const [initialDraftId] = useState(() => (user ? params.get('job') ?? params.get('draft') : null));
  const [describeParam] = useState(() => params.get('describe') ?? params.get('description') ?? params.get('title') ?? '');
  // A job typed on this device before logging in comes back as it was left
  const [stored] = useState(() => (initialDraftId ? null : storedJob(params, describeParam)));
  const [presetCategory] = useState(() => stored?.category ?? params.get('category'));
  // Posting for a chosen pro (from their profile): send it to them once posted
  const [inviteeId] = useState(() => stored?.invite ?? params.get('invite'));
  const invitee = useGetProviderQuery({ id: inviteeId ?? '' }, { skip: !inviteeId });
  const addresses = useGetAddressesQuery(undefined, { skip: isGuest });
  // undefined until the customer picks: a new job starts at the default address
  const [pickedAddressId, setPickedAddressId] = useState<string | null | undefined>(undefined);
  const [inviteProvider] = useInviteProviderMutation();
  const [jobId, setJobId] = useState<string | null>(initialDraftId);
  // The saved job's id as soon as it exists, and the create in flight: two saves at once (a photo and "Save draft")
  // must update one job, never create two
  const savedId = useRef<string | null>(initialDraftId);
  const creating = useRef<Promise<string> | null>(null);
  const draft = useGetJobQuery(initialDraftId ?? '', { skip: !initialDraftId });
  const catalog = useGetSkillCatalogQuery();
  const [createJob] = useCreateJobMutation();
  const [updateJob] = useUpdateJobMutation();
  const [deleteJob] = useDeleteJobMutation();
  const [assistJob, assisting] = useAssistJobMutation();
  const [form] = Form.useForm<PostJobFormValues>();
  const whenDay = Form.useWatch('whenDay', form);
  const budgetValue = Form.useWatch('budget', form);
  const location = useCurrentLocation(draft.data?.coordinates ?? null);
  const [step, setStep] = useState<'describe' | 'details'>(stored?.step ?? (initialDraftId ? 'details' : 'describe'));
  const [describeText, setDescribeText] = useState(stored?.describeText ?? describeParam);
  // How the form was filled in from the customer's words; null when they filled it in themselves
  const [suggestion, setSuggestion] = useState<'ai' | 'keywords' | null>(stored?.suggestion ?? null);
  const [saving, setSaving] = useState<'draft' | 'post' | 'delete' | null>(null);
  const [error, setError] = useState<string>();
  // "Review your job": straight back to it after logging in on another page (e.g. a password reset)
  const [reviewOpen, setReviewOpen] = useState(() => Boolean(user && stored?.pendingSubmit));
  const [reviewNote, setReviewNote] = useState<string>();
  const [showRestored, setShowRestored] = useState(Boolean(stored));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const categoryId = Form.useWatch('categoryId', form);
  const photos = useJobPhotos(draft.data?.attachments);
  // Unsaved changes: leaving asks first. A ref, so a save followed by navigation isn't blocked by a stale render.
  // Guests are never asked: their job is kept on the device.
  const dirty = useRef(false);
  const guest = useRef(isGuest);
  useEffect(() => {
    guest.current = isGuest;
  }, [isGuest]);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => dirty.current && !guest.current && currentLocation.pathname !== nextLocation.pathname,
  );

  /* The guest's copy on this device: written shortly after each change, and right away when leaving or posting */
  const latest = useRef({ step, describeText, suggestion });
  useEffect(() => {
    latest.current = { step, describeText, suggestion };
  }, [step, describeText, suggestion]);
  const touched = useRef(Boolean(stored));
  const stashTimer = useRef<number | undefined>(undefined);
  const stash = useCallback(
    (pendingSubmit = false) => {
      window.clearTimeout(stashTimer.current);
      if (!touched.current) return;
      const values: PostJobFormValues = form.getFieldsValue(true);
      // The form isn't on screen yet (still loading): nothing to read, keep what's stored
      if (!Object.keys(values).length) return;
      saveGuestJobDraft<PostJobFormValues>({
        ...latest.current,
        values,
        invite: inviteeId,
        category: presetCategory,
        pendingSubmit,
      });
    },
    [form, inviteeId, presetCategory],
  );
  const stashSoon = () => {
    if (!guest.current) return;
    touched.current = true;
    window.clearTimeout(stashTimer.current);
    stashTimer.current = window.setTimeout(() => stash(), 400);
  };
  useEffect(() => {
    if (guest.current && touched.current) stash();
  }, [step, describeText, suggestion, stash]);

  /* "Use my current location" and the map pin fill in pincode, area and street: only fields that are empty or that
     were filled this way before, never what the customer typed */
  const [lookupAddress, addressLookup] = useLazyReverseGeocodeQuery();
  const [addressFilled, setAddressFilled] = useState(false);
  const autoFilled = useRef<Partial<Record<'pincode' | 'areaName' | 'addressLine', string>>>({});
  const looked = useRef<string | null>(null);
  const geoTimer = useRef<number | undefined>(undefined);
  const pointKey = location.coordinates ? `${location.coordinates.latitude},${location.coordinates.longitude}` : null;
  useEffect(() => {
    if (!pointKey || pointKey === looked.current) return;
    window.clearTimeout(geoTimer.current);
    // Wait for the map to settle after a drag
    geoTimer.current = window.setTimeout(() => {
      looked.current = pointKey;
      const [latitude = 0, longitude = 0] = pointKey.split(',').map(Number);
      void lookupAddress({ latitude, longitude }, true)
        .unwrap()
        .then((place) => {
          const found = { pincode: place.pincode, areaName: place.areaName, addressLine: place.addressLine };
          const patch: Partial<PostJobFormValues> = {};
          (Object.keys(found) as (keyof typeof found)[]).forEach((field) => {
            const value = found[field];
            const current = form.getFieldValue(field) as string | undefined;
            if (!value || (current && current !== autoFilled.current[field])) return;
            patch[field] = value;
            autoFilled.current[field] = value;
          });
          if (Object.keys(patch).length) {
            form.setFieldsValue(patch);
            dirty.current = true;
            stashSoon();
          }
          setAddressFilled(Boolean(place.pincode || place.areaName));
        })
        .catch(() => setAddressFilled(false));
    }, 600);
    return () => window.clearTimeout(geoTimer.current);
    // stashSoon only reads refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pointKey, lookupAddress, form]);

  // Photos kept on the device by the earlier visit
  const restoredPhotos = useRef(false);
  useEffect(() => {
    if (!stored || restoredPhotos.current) return;
    restoredPhotos.current = true;
    void listGuestPhotos().then((list) => list.length && photos.restoreLocal(list));
  }, [stored, photos]);

  // One dialog per blocked navigation, however often the screen re-renders behind it
  const confirming = useRef(false);
  useEffect(() => {
    if (blocker.state !== 'blocked' || confirming.current) return;
    confirming.current = true;
    modal.confirm({
      title: 'Leave without saving?',
      content: 'Your job details will be lost. Save a draft to finish it later.',
      okText: 'Leave',
      cancelText: 'Stay',
      onOk: () => {
        confirming.current = false;
        blocker.proceed();
      },
      onCancel: () => {
        confirming.current = false;
        blocker.reset();
      },
    });
  }, [blocker, modal]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (guest.current) {
        stash();
        return;
      }
      if (dirty.current) event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [stash]);

  // Arrived with `?describe=` (home box, search): fill the form in straight away
  const autoAssisted = useRef(false);
  useEffect(() => {
    if (autoAssisted.current || initialDraftId || stored || !describeParam.trim()) return;
    autoAssisted.current = true;
    touched.current = true;
    assistJob(describeParam.trim())
      .unwrap()
      .then((s) => {
        form.setFieldsValue(fromSuggestion(s, presetCategory));
        setSuggestion(s.source);
      })
      .catch(() => form.setFieldsValue({ description: describeParam.trim() }))
      .finally(() => setStep('details'));
  }, [assistJob, describeParam, form, initialDraftId, presetCategory, stored]);

  if (catalog.isLoading || addresses.isLoading || (initialDraftId && draft.isLoading)) return { status: 'loading' };
  // A draft that's gone (deleted, or not yours) or no categories to pick: say so instead of an empty form
  if (initialDraftId && !draft.data) {
    return { status: 'error', message: apiErrorMessage(draft.error), onRetry: () => void draft.refetch() };
  }
  if (!catalog.data) return { status: 'error', message: apiErrorMessage(catalog.error), onRetry: () => void catalog.refetch() };

  const savedAddresses = isGuest ? [] : addresses.data ?? [];
  // A draft reopens at the saved address it was posted from
  const draftAddressId =
    savedAddresses.find((a) => a.pincode === draft.data?.pincode && a.areaName === draft.data?.areaName)?.id ?? null;
  const addressId =
    pickedAddressId === undefined
      ? initialDraftId ? draftAddressId : stored ? null : savedAddresses.find((a) => a.isDefault)?.id ?? null
      : pickedAddressId;
  const address = savedAddresses.find((a) => a.id === addressId) ?? null;
  const inviteeName = invitee.data?.displayName ?? null;
  const categories = catalog.data;

  // A posted job is edited in place: it stays posted and keeps its quotes
  const mode: PostJobMode = !initialDraftId ? 'new' : draft.data?.status === JobStatus.OPEN ? 'edit' : 'draft';
  const leave = (to: string) => {
    dirty.current = false;
    void navigate(to, { replace: true });
  };
  const backToJob = (id: string) => leave(toPath(RouterKeys.JOB_DETAIL, { id }));

  const toInput = (values: PostJobFormValues, submit: boolean): JobInput => {
    // Keep a saved time the customer didn't touch (it may not sit on a slot); "as soon as possible" is always now
    const savedTime = draft.data?.scheduledAt;
    const keepTime =
      savedTime && new Date(savedTime) > new Date() && values.whenDay !== WhenDay.ASAP &&
      !form.isFieldsTouched(['whenDay', 'whenDate', 'whenSlot']);
    return {
      title: values.title?.trim() || undefined,
      description: values.description?.trim() || null,
      categoryId: values.categoryId ?? null,
      coordinates: address ? address.coordinates : location.coordinates,
      pincode: values.pincode || null,
      areaName: values.areaName?.trim() || null,
      addressLine: address ? address.addressLine : values.addressLine?.trim() || null,
      budget: values.budget ?? null,
      scheduledAt: keepTime ? undefined : toSchedule(values),
      durationMins: values.durationMins ?? null,
      isEmergency: Boolean(values.isEmergency),
      submit,
    };
  };

  const persist = async (submit: boolean) => {
    const input = toInput(form.getFieldsValue(true), submit);
    if (!savedId.current && creating.current) await creating.current;
    if (savedId.current) {
      const job = await updateJob({ id: savedId.current, ...input }).unwrap();
      return job.id;
    }
    creating.current = createJob(input)
      .unwrap()
      .then((job) => {
        savedId.current = job.id;
        setJobId(job.id);
        // Reloading the page now continues this draft instead of starting a new one
        setParams((params) => {
          params.set('job', job.id);
          params.delete('describe');
          return params;
        }, { replace: true });
        return job.id;
      });
    try {
      return await creating.current;
    } finally {
      creating.current = null;
    }
  };

  /** Checks the form; on a problem, scrolls to the first one and returns false */
  const validate = async () => {
    try {
      await form.validateFields();
      return true;
    } catch (e) {
      const first = (e as { errorFields?: { name: (string | number)[] }[] }).errorFields?.[0];
      if (first) form.scrollToField(first.name, { behavior: 'smooth', block: 'center' });
      return false;
    }
  };

  const save = async (submit: boolean) => {
    setError(undefined);
    if (submit) {
      if (!(await validate())) return;
      if (photos.uploading) {
        setError('Wait for your photos to finish uploading.');
        return;
      }
    }
    setSaving(submit ? 'post' : 'draft');
    try {
      // Photos picked before logging in go up first: pros are told about a posted job straight away
      let failedPhotos = 0;
      let id: string;
      if (photos.hasPending()) {
        id = await persist(false);
        failedPhotos = await photos.uploadPending(id);
        if (submit) id = await persist(true);
      } else {
        id = await persist(submit);
      }
      dirty.current = false;
      // Saved to the account now: the copy on this device isn't needed
      void clearGuestJobDraft();
      setShowRestored(false);
      if (failedPhotos) message.warning(`${failedPhotos} photo${failedPhotos > 1 ? 's' : ''} couldn't be uploaded.`);
      if (mode === 'edit') {
        message.success('Job updated. Pros who already quoted will see it was changed.');
        backToJob(id);
      } else if (submit && inviteeId) {
        try {
          await inviteProvider({ jobId: id, providerId: inviteeId, message: null }).unwrap();
          message.success(`Job posted and sent to ${inviteeName ?? 'the pro'}.`);
        } catch (e) {
          message.warning(`Job posted, but it couldn't be sent to ${inviteeName ?? 'the pro'}: ${apiErrorMessage(e)}`);
        }
        backToJob(id);
      } else if (submit) {
        message.success('Job posted. Pros nearby are being told about it now.');
        backToJob(id);
      } else {
        message.success('Draft saved. Continue any time from My jobs.');
      }
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setSaving(null);
    }
  };

  /** Photos attach to a saved job; the first photo saves a draft. */
  const ensureJob = async () => {
    if (savedId.current) return savedId.current;
    try {
      const id = await persist(false);
      dirty.current = false;
      return id;
    } catch (e) {
      setError(apiErrorMessage(e));
      return null;
    }
  };

  /** "Post job": check the form, then "Review your job" (a posted job being edited saves straight away) */
  const onPost = async () => {
    if (mode === 'edit') {
      void save(true);
      return;
    }
    setError(undefined);
    if (!(await validate())) return;
    setReviewNote(undefined);
    setReviewOpen(true);
  };

  /** Review → Post. A guest logs in (or signs up) in the popup first; the job is posted as soon as that's done. */
  const onConfirm = async () => {
    if (!(await validate())) {
      setReviewOpen(false);
      return;
    }
    if (isGuest) {
      touched.current = true;
      // Kept on the device as "posting": a detour (password reset, another tab) comes back to finish it
      stash(true);
      setReviewNote(undefined);
      const signedIn = await requireLogin(LoginReason.POST_JOB);
      if (!signedIn) {
        setReviewNote("Log in whenever you're ready. Your job is saved on this device.");
        return;
      }
    }
    await save(true);
  };

  const toDetails = async () => {
    const text = describeText.trim();
    if (text.length < 3) {
      message.info('Tell us a little about the job first.');
      return;
    }
    dirty.current = true;
    touched.current = true;
    try {
      const s = await assistJob(text).unwrap();
      form.setFieldsValue(fromSuggestion(s, presetCategory));
      setSuggestion(s.source);
    } catch {
      message.warning("We couldn't fill this in automatically. Add the details below.");
      form.setFieldsValue({ description: text });
      setSuggestion(null);
    }
    setStep('details');
  };

  /** "Start over" on a job kept from an earlier visit: forget it and begin an empty one */
  const restartFresh = () => {
    void clearGuestJobDraft().then(() => {
      dirty.current = false;
      setParams(new URLSearchParams(), { replace: true });
      onRestart();
    });
  };

  const leftToday = slotsLeftToday();
  const dayOptions: ChipOption<WhenDay>[] = [
    { value: WhenDay.ASAP, label: 'As soon as possible' },
    { value: WhenDay.TODAY, label: 'Today', disabled: !leftToday.length },
    { value: WhenDay.TOMORROW, label: 'Tomorrow' },
    { value: WhenDay.DATE, label: 'Pick a date' },
  ];
  const slotOptions: ChipOption<WhenSlot>[] = SLOTS.map((slot) => ({
    value: slot,
    label: SLOT_LABELS[slot],
    disabled: whenDay === WhenDay.TODAY && !leftToday.includes(slot),
  }));

  // What "Review your job" shows: only what's filled in
  const values: PostJobFormValues = form.getFieldsValue(true);
  const when = values.whenDay
    ? [
        values.whenDay === WhenDay.DATE && values.whenDate
          ? `On ${new Date(`${values.whenDate}T00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}`
          : DAY_LABELS[values.whenDay],
        values.whenDay !== WhenDay.ASAP && values.whenSlot ? SLOT_LABELS[values.whenSlot] : null,
      ]
        .filter(Boolean)
        .join(', ')
    : 'Flexible';
  const reviewRows = [
    { label: 'Category', value: categories.find((c) => c.id === values.categoryId)?.name ?? '' },
    { label: 'Details', value: values.description?.trim() ?? '' },
    { label: 'Where', value: [address ? ADDRESS_LABEL[address.label] : null, values.areaName?.trim(), values.pincode].filter(Boolean).join(' · ') },
    { label: 'When', value: values.isEmergency ? `${when} · Emergency` : when },
    { label: 'How long', value: values.durationMins ? DURATION_LABELS[values.durationMins] ?? '' : '' },
    { label: 'Budget', value: values.budget ? formatINR(values.budget) : 'Open to quotes' },
  ].filter((row) => row.value);

  return {
    status: 'ready',
    mode,
    step,
    describe: {
      value: describeText,
      onChange: (value) => {
        touched.current = true;
        setDescribeText(value);
      },
      onContinue: () => void toDetails(),
      onSkip: () => {
        const text = describeText.trim();
        if (text) {
          dirty.current = true;
          form.setFieldsValue({ description: text });
        }
        setSuggestion(null);
        setStep('details');
      },
      loading: assisting.isLoading,
    },
    // Kept from an earlier visit wins (its Start over clears everything); otherwise how the form was filled in
    notice: showRestored
      ? {
          tone: 'kept',
          text: 'Welcome back. We kept the job you started on this device.',
          onStartOver: () => restartFresh(),
        }
      : suggestion && {
          tone: suggestion,
          text:
            suggestion === 'ai'
              ? 'We drafted this from what you wrote. Check it, then post.'
              : 'We filled in what we could from what you wrote. Check it, then post.',
          onStartOver: () => {
            setSuggestion(null);
            setStep('describe');
          },
        },
    form,
    initialValues: {
      ...fromDraft(draft.data, params),
      // A new job starts at the default address
      ...(!draft.data && address && { pincode: address.pincode, areaName: address.areaName }),
      ...stored?.values,
    },
    onValuesChange: (changed) => {
      dirty.current = true;
      stashSoon();
      // Typing a different pincode or area means it's not the saved address any more
      if (address && (('pincode' in changed && changed.pincode !== address.pincode) || ('areaName' in changed && changed.areaName !== address.areaName))) {
        setPickedAddressId(null);
      }
      // A day needs a time of day: the first one still open
      if ('whenDay' in changed && changed.whenDay && changed.whenDay !== WhenDay.ASAP) {
        const open = changed.whenDay === WhenDay.TODAY ? slotsLeftToday() : SLOTS;
        const slot = form.getFieldValue('whenSlot') as WhenSlot | undefined;
        if (!slot || !open.includes(slot)) form.setFieldValue('whenSlot', open[0]);
      }
    },
    invitee: inviteeId ? inviteeName ?? 'the pro' : null,
    addresses: savedAddresses.length
      ? {
          items: savedAddresses.map((a) => ({ id: a.id, label: `${ADDRESS_LABEL[a.label]} · ${a.areaName}` })),
          selectedId: addressId,
          onSelect: (id) => {
            setPickedAddressId(id);
            const picked = savedAddresses.find((a) => a.id === id);
            form.setFieldsValue(picked ? { pincode: picked.pincode, areaName: picked.areaName } : { pincode: undefined, areaName: undefined });
          },
        }
      : null,
    askAddressLine: !address,
    savedAddressLine: address?.addressLine ?? null,
    category: (() => {
      const picked = categories.find((c) => c.id === categoryId);
      return picked ? { label: picked.name, Icon: categoryIcon(picked.icon) } : null;
    })(),
    categoryPicker: {
      open: pickerOpen,
      onOpen: () => {
        setPickerQuery('');
        setPickerOpen(true);
      },
      onClose: () => setPickerOpen(false),
      query: pickerQuery,
      onQueryChange: setPickerQuery,
      items: categories
        .filter((c) => {
          const term = pickerQuery.trim().toLowerCase();
          return !term || c.name.toLowerCase().includes(term) || c.skills.some((s) => s.name.toLowerCase().includes(term));
        })
        .map((c) => ({
          value: c.id,
          label: c.name,
          Icon: categoryIcon(c.icon),
          selected: c.id === categoryId,
          onSelect: () => {
            form.setFieldValue('categoryId', c.id);
            void form.validateFields(['categoryId']).catch(() => undefined);
            dirty.current = true;
            stashSoon();
            setPickerOpen(false);
          },
        })),
    },
    budget: {
      presets: BUDGET_PRESETS,
      value: typeof budgetValue === 'number' ? budgetValue : null,
      onPick: (amount) => {
        form.setFieldValue('budget', amount ?? undefined);
        dirty.current = true;
        stashSoon();
      },
    },
    location,
    map:
      !address && location.coordinates
        ? {
            point: location.coordinates,
            onMove: location.onSet,
            filling: addressLookup.isFetching,
            filled: addressFilled,
          }
        : null,
    when: {
      dayOptions,
      slotOptions,
      showDate: whenDay === WhenDay.DATE,
      showSlots: Boolean(whenDay) && whenDay !== WhenDay.ASAP,
      minDate: localDay(addDays(new Date(), 1)),
    },
    photos: {
      items: photos.items,
      max: JOB_MEDIA.maxCount,
      disabled: saving !== null,
      onAdd: (files) => {
        if (isGuest) {
          touched.current = true;
          photos.addLocal(files);
          stash();
          return;
        }
        void photos.add(files, ensureJob);
      },
      onRemove: (photoId) => photos.remove(photoId, jobId),
    },
    saving,
    error,
    onSaveDraft: () => {
      if (!isGuest) {
        void save(false);
        return;
      }
      touched.current = true;
      stash();
      message.success('Saved on this device. Log in when you post to keep it in My jobs.');
    },
    onPost: () => void onPost(),
    deleteDraft:
      mode === 'draft' && jobId
        ? {
            confirming: confirmDelete,
            onAsk: () => setConfirmDelete(true),
            onCancel: () => setConfirmDelete(false),
            onConfirm: async () => {
              setConfirmDelete(false);
              setSaving('delete');
              try {
                await deleteJob(jobId).unwrap();
                message.success('Draft deleted.');
                leave(RouterKeys.JOBS);
              } catch (e) {
                setError(apiErrorMessage(e));
              } finally {
                setSaving(null);
              }
            },
          }
        : null,
    onBackToDescribe: mode === 'new' ? () => setStep('describe') : null,
    onCancel: () => (jobId ? backToJob(jobId) : leave(RouterKeys.JOBS)),
    restored: showRestored ? { onStartOver: () => restartFresh() } : null,
    review: {
      open: reviewOpen,
      title: values.title?.trim() || values.description?.trim().split('\n')[0]?.slice(0, 80) || 'Your job',
      rows: reviewRows,
      photos: photos.items.filter((item) => !item.error),
      invitee: inviteeId ? inviteeName ?? 'the pro' : null,
      needsLogin: isGuest,
      note: reviewNote,
      posting: saving === 'post',
      error,
      onConfirm: () => void onConfirm(),
      onEdit: () => setReviewOpen(false),
    },
  };
};

const TOP_TITLES = { new: 'New job', draft: 'Finish your job', edit: 'Edit job' };

/** The top bar: the Post tab's root while describing; a full-screen task (back, title, Save) on the details */
const PostJob = ({ onRestart }: { onRestart: () => void }) => {
  const props = usePostJob(onRestart);
  const ready = props.status === 'ready' ? props : null;
  const details = ready?.step === 'details';
  useScreen(
    details && ready
      ? {
          title: TOP_TITLES[ready.mode],
          back: ready.onBackToDescribe ?? true,
          hideTabs: true,
          action:
            ready.mode === 'edit'
              ? null
              : { label: 'Save', onPress: ready.onSaveDraft, loading: ready.saving === 'draft', disabled: ready.saving !== null },
        }
      : {},
  );
  return <PostJobForm {...props} />;
};

/** /jobs/new: post a custom job, continue a draft or edit a posted one (`?job=<id>`). "Start over" remounts it empty. */
const PostJobPage = () => {
  const [round, setRound] = useState(0);
  return (
    <SuspenseWrapper>
      <PostJob key={round} onRestart={() => setRound((n) => n + 1)} />
    </SuspenseWrapper>
  );
};

export default PostJobPage;
