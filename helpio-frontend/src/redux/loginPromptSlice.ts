import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { LoginReason } from '@/common/CommonEnum';

/**
 * The one log-in popup (mounted by MainPage). Guests browse freely; an action that needs an account opens it
 * with a reason, and `useRequireLogin` waits for it to end: completed (signed in, profile done) or closed.
 */
interface LoginPromptState {
  open: boolean;
  reason: LoginReason | null;
}

const initialState: LoginPromptState = { open: false, reason: null };

const loginPromptSlice = createSlice({
  name: 'loginPrompt',
  initialState,
  reducers: {
    loginPromptOpened: (state, action: PayloadAction<LoginReason>) => {
      state.open = true;
      state.reason = action.payload;
    },
    /** Dismissed, or left for another page: whoever waits gets `false` */
    loginPromptClosed: () => initialState,
    /** Signed in with a complete profile: whoever waits gets `true` */
    loginPromptCompleted: () => initialState,
  },
  selectors: {
    selectLoginPrompt: (state) => state,
  },
});

export const { loginPromptOpened, loginPromptClosed, loginPromptCompleted } = loginPromptSlice.actions;
export const { selectLoginPrompt } = loginPromptSlice.selectors;
export default loginPromptSlice;

/* Callers waiting on the popup (outside the store: promises aren't state). Settled by the store's listener. */
let waiting: ((signedIn: boolean) => void)[] = [];

export const waitForLoginPrompt = () => new Promise<boolean>((resolve) => waiting.push(resolve));

export const settleLoginPrompt = (signedIn: boolean) => {
  const settled = waiting;
  waiting = [];
  settled.forEach((resolve) => resolve(signedIn));
};
