import { App } from 'antd';
import { useEffect, useRef, useState } from 'react';
import type { JobAttachment } from '@/common/CommonDto';
import type { PhotoItem } from '@/components/common';
import { apiErrorMessage } from '@/lib/apiError';
import { deleteGuestPhoto, saveGuestPhoto } from '@/lib/guestJobDraft';
import type { GuestPhoto } from '@/lib/guestJobDraft';
import { JOB_MEDIA, pickMedia } from '@/lib/media';
import { useAddAttachmentMutation, useDeleteAttachmentMutation } from './postJob.api';

/**
 * The post form's photos: the draft's saved ones plus those added here, each uploaded as soon as it's picked.
 * Photos attach to a saved job, so `add` gets the job id from `ensureJob` (which saves a draft the first time).
 * A guest has no job yet: `addLocal` keeps the files on the device (also in IndexedDB, to survive a refresh) and
 * `uploadPending` sends them once there's an account and a job.
 */
export const useJobPhotos = (saved: JobAttachment[] | undefined) => {
  const { message } = App.useApp();
  const [addAttachment] = useAddAttachmentMutation();
  const [deleteAttachment] = useDeleteAttachmentMutation();
  // Photos added on this screen; saved draft photos come from the server
  const [uploads, setUploads] = useState<PhotoItem[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  // Picked before logging in, not uploaded yet: item id → file
  const pending = useRef(new Map<string, File>());
  // Local previews of photos being uploaded, released once uploaded, removed or when leaving the page
  const previews = useRef(new Set<string>());
  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const uploadIds = new Set(uploads.map((item) => item.id));
  const items: PhotoItem[] = [
    ...(saved ?? [])
      .filter((item) => !removed.includes(item.id) && !uploadIds.has(item.id))
      .map((item) => ({ id: item.id, url: item.url, isVideo: item.contentType.startsWith('video/'), uploading: false })),
    ...uploads,
  ];

  const forget = (url: string) => {
    if (!url.startsWith('blob:')) return;
    URL.revokeObjectURL(url);
    previews.current.delete(url);
  };

  const preview = (file: File) => {
    const url = URL.createObjectURL(file);
    previews.current.add(url);
    return url;
  };

  const mark = (id: string, patch: Partial<PhotoItem>) =>
    setUploads((list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  /** Uploads one file shown as item `id`; true when stored */
  const send = async (jobId: string, file: File, id: string, url: string) => {
    mark(id, { uploading: true, error: undefined });
    try {
      const stored = await addAttachment({ jobId, file }).unwrap();
      mark(id, { id: stored.id, url: stored.url, uploading: false });
      // The stored copy shows now; the local preview isn't needed
      forget(url);
      return true;
    } catch (e) {
      mark(id, { uploading: false, error: apiErrorMessage(e).length > 40 ? 'Upload failed' : apiErrorMessage(e) });
      return false;
    }
  };

  const upload = (jobId: string, file: File) => {
    const id = crypto.randomUUID();
    const url = preview(file);
    setUploads((list) => [...list, { id, url, isVideo: file.type.startsWith('video/'), uploading: true }]);
    return send(jobId, file, id, url);
  };

  /** Shows files kept on the device, not uploaded yet */
  const keep = (photos: GuestPhoto[]) => {
    photos.forEach(({ id, file }) => pending.current.set(id, file));
    setUploads((list) => [
      ...list,
      ...photos.map(({ id, file }) => ({ id, url: preview(file), isVideo: file.type.startsWith('video/'), uploading: false })),
    ]);
  };

  return {
    items,
    uploading: items.some((item) => item.uploading),
    /** Some photos were picked before logging in and aren't uploaded yet */
    hasPending: () => pending.current.size > 0,
    add: async (files: File[], ensureJob: () => Promise<string | null>) => {
      const { accepted, warnings } = pickMedia(files, JOB_MEDIA, items.length);
      warnings.forEach((text) => message.warning(text));
      if (!accepted.length) return;
      const jobId = await ensureJob();
      if (jobId) await Promise.all(accepted.map((file) => upload(jobId, file)));
    },
    /** A guest's photos: kept on the device until `uploadPending` */
    addLocal: (files: File[]) => {
      const { accepted, warnings } = pickMedia(files, JOB_MEDIA, items.length);
      warnings.forEach((text) => message.warning(text));
      const photos = accepted.map((file) => ({ id: crypto.randomUUID(), file }));
      photos.forEach(({ id, file }) => void saveGuestPhoto(id, file));
      keep(photos);
    },
    /** Photos saved on the device by an earlier visit */
    restoreLocal: keep,
    /** Uploads the photos kept on the device to `jobId`; resolves with how many failed */
    uploadPending: async (jobId: string) => {
      const waiting = [...pending.current];
      pending.current.clear();
      const results = await Promise.all(
        waiting.map(([id, file]) => {
          const url = uploads.find((item) => item.id === id)?.url ?? '';
          return send(jobId, file, id, url);
        }),
      );
      return results.filter((ok) => !ok).length;
    },
    remove: async (photoId: string, jobId: string | null) => {
      const local = uploads.find((item) => item.id === photoId);
      if (local) forget(local.url);
      if (pending.current.has(photoId)) {
        pending.current.delete(photoId);
        void deleteGuestPhoto(photoId);
        setUploads((list) => list.filter((item) => item.id !== photoId));
        return;
      }
      if (local?.error || !jobId) {
        setUploads((list) => list.filter((item) => item.id !== photoId));
        return;
      }
      try {
        await deleteAttachment({ jobId, attachmentId: photoId }).unwrap();
        setUploads((list) => list.filter((item) => item.id !== photoId));
        setRemoved((ids) => [...ids, photoId]);
      } catch (e) {
        message.error(apiErrorMessage(e));
      }
    },
  };
};
