
import { configureStore } from "@reduxjs/toolkit";

import habitsReducer from "../features/habits/habitsSlice";
import authReducer from "../features/auth/authSlice";
import trackingReducer from "../features/tracking/trackingSlice";
import achievementsReducer from "../features/achievements/achievementsSlice";

export const store = configureStore({
  reducer: {
    habits: habitsReducer,
    auth: authReducer,
    tracking: trackingReducer,
    achievements: achievementsReducer
  }
});
