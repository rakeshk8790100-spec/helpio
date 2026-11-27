import { createContext, useContext, useEffect } from 'react';

/** What a screen wants from the app shell's top bar and tabs */
export interface ScreenOptions {
  /** Shown centred in the top bar on detail screens */
  title?: string;
  /** A detail screen: back chevron instead of the logo. true = previous page; a path; or a handler (e.g. a previous step) */
  back?: boolean | string | (() => void);
  /** Full-screen task (chat, posting a job): no bottom tabs */
  hideTabs?: boolean;
  /** A text button on the right of the top bar, e.g. "Save" or "Edit" */
  action?: { label: string; onPress: () => void; loading?: boolean; disabled?: boolean } | null;
}

export type SetScreen = (options: ScreenOptions | null) => void;

export const ScreenContext = createContext<SetScreen>(() => undefined);

/**
 * Describes this screen's top bar (title, back, action) and whether the tabs show. Call it from a page's logic;
 * the shell resets when the page goes away. Layouts stay free of navigation code.
 */
export const useScreen = (options: ScreenOptions) => {
  const setScreen = useContext(ScreenContext);
  // After every render: the shell ignores unchanged values, and keeps the newest action handler
  useEffect(() => {
    setScreen(options);
  });
  useEffect(() => () => setScreen(null), [setScreen]);
};
