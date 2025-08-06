import {configureStore} from '@reduxjs/toolkit';

import authReducer from './slices/authSlice'; // Import your auth slice
import taskReducer from './slices/taskSlice'; // Import your task slice

export const store = configureStore({
  reducer: {
    auth: authReducer, // Add the auth slice to the store
    tasks: taskReducer, // Add the task slice to the store
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false, // Avoid warnings with AsyncStorage
    }),
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
export default store;
