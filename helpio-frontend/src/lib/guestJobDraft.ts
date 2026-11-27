/**
 * A job a signed-out visitor is filling in, kept on this device so nothing is lost on the way to logging in
 * (the log-in popup, a refresh, the password-reset page). Form fields go to localStorage, photos to IndexedDB.
 * Every access is guarded: with storage blocked (private mode) the post form still works, only without the copy.
 */

const KEY = 'helpio_guest_job_draft';
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export interface GuestJobDraft<Values = Record<string, unknown>> {
  v: 1;
  values: Values;
  step: 'describe' | 'details';
  describeText: string;
  suggestion: 'ai' | 'keywords' | null;
  /** `?invite=` and `?category=` the form was opened with */
  invite: string | null;
  category: string | null;
  /** "Post job" was tapped: posting continues right after logging in */
  pendingSubmit: boolean;
  savedAt: number;
}

export type GuestJobDraftInput<Values> = Omit<GuestJobDraft<Values>, 'v' | 'savedAt'>;

export const loadGuestJobDraft = <Values = Record<string, unknown>>(): GuestJobDraft<Values> | null => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as GuestJobDraft<Values>;
    if (draft.v !== 1 || Date.now() - draft.savedAt > MAX_AGE_MS) {
      void clearGuestJobDraft();
      return null;
    }
    return draft;
  } catch {
    return null;
  }
};

export const saveGuestJobDraft = <Values>(draft: GuestJobDraftInput<Values>) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...draft, v: 1, savedAt: Date.now() }));
  } catch {
    // Storage full or blocked: the form still works, only without a copy on the device
  }
};

/** A guest tapped "Post job" and left to log in (e.g. to reset a password): finish posting when they're back */
export const hasPendingGuestJob = () => loadGuestJobDraft()?.pendingSubmit === true;

/* Photos: Files can't go in localStorage, IndexedDB keeps them as they are. */

const DB = 'helpio';
const STORE = 'guestJobPhotos';

interface StoredPhoto {
  id: string;
  blob: Blob;
  name: string;
  type: string;
  addedAt: number;
}

const openDb = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

/** Runs one request against the photo store; resolves with its result, or undefined if IndexedDB isn't available */
const withStore = async <T,>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) => {
  try {
    const db = await openDb();
    return await new Promise<T | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = run(tx.objectStore(STORE));
      tx.oncomplete = () => {
        db.close();
        resolve(request.result);
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    return undefined;
  }
};

export interface GuestPhoto {
  id: string;
  file: File;
}

export const saveGuestPhoto = (id: string, file: File) =>
  withStore('readwrite', (store) => store.put({ id, blob: file, name: file.name, type: file.type, addedAt: Date.now() } satisfies StoredPhoto));

export const deleteGuestPhoto = (id: string) => withStore('readwrite', (store) => store.delete(id));

export const listGuestPhotos = async (): Promise<GuestPhoto[]> => {
  const rows = ((await withStore('readonly', (store) => store.getAll())) ?? []) as StoredPhoto[];
  return rows
    .sort((a, b) => a.addedAt - b.addedAt)
    .map((row) => ({ id: row.id, file: new File([row.blob], row.name, { type: row.type }) }));
};

/** After posting, on "Start over", and on log-out */
export const clearGuestJobDraft = async () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing stored
  }
  await withStore('readwrite', (store) => store.clear());
};
