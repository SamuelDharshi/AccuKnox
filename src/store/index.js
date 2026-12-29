import { configureStore } from '@reduxjs/toolkit';
import dashboard from './dashboardSlice';
import { load, save } from './persist';

export const store = configureStore({
  reducer: { dashboard },
  preloadedState: load(),
});

store.subscribe(() => save(store.getState()));
