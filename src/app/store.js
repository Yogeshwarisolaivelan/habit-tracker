import { configureStore } from "@reduxjs/toolkit";

import habitsReducer from "../features/habits/habitsSlice";
import authReducer from "../features/auth/authSlice";

export const store = configureStore({
  reducer: {
    habits: habitsReducer,
    auth: authReducer
  }
});