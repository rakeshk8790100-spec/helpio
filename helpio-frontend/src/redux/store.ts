import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { authStorage } from '@/config/base_service/auth.storage';
import { baseApi } from '@/config/base_service/base.api';
import { clearGuestJobDraft } from '@/lib/guestJobDraft';
import authSlice, { signedOut } from './authSlice';
import loginPromptSlice, { loginPromptClosed, loginPromptCompleted, settleLoginPrompt } from './loginPromptSlice';

// When a session ends (logout or a rejected token), drop all cached API data so the next user starts clean.
const sessionListener = createListenerMiddleware();
sessionListener.startListening({
  actionCreator: signedOut,
  effect: (_, { dispatch }) => {
    dispatch(baseApi.util.resetApiState());
    // A job typed on this device before logging in must not show up for the next person
    void clearGuestJobDraft();
  },
});
// Whoever opened the log-in popup (useRequireLogin) learns how it ended
sessionListener.startListening({
  actionCreator: loginPromptCompleted,
  effect: () => settleLoginPrompt(true),
});
sessionListener.startListening({
  actionCreator: loginPromptClosed,
  effect: () => settleLoginPrompt(false),
});

export const store = configureStore({
  reducer: {
    [authSlice.reducerPath]: authSlice.reducer,
    [loginPromptSlice.reducerPath]: loginPromptSlice.reducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(sessionListener.middleware).concat(baseApi.middleware),
});

// Enable listener behavior for refetchOnFocus and refetchOnReconnect
setupListeners(store.dispatch);

// Persist the session whenever it changes (reducers stay pure)
let lastAuth = store.getState().auth;
store.subscribe(() => {
  const { auth } = store.getState();
  if (auth === lastAuth) return;
  lastAuth = auth;
  if (auth.token && auth.user) {
    authStorage.save({ token: auth.token, user: auth.user });
  } else {
    authStorage.clear();
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
