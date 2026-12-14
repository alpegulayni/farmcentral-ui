import { configureStore } from '@reduxjs/toolkit';
import { farmCentralApi } from './services/farmCentralApi';

export const store = configureStore({
  reducer: { [farmCentralApi.reducerPath]: farmCentralApi.reducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(farmCentralApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
