
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  unlockedAchievements: [],

  milestones: [
    { id: 1, days: 3, title: "🥉 3 Day Starter" },
    { id: 2, days: 7, title: "🥈 7 Day Warrior" },
    { id: 3, days: 14, title: "🥇 14 Day Champion" },
    { id: 4, days: 30, title: "🏆 30 Day Master" }
  ]
};

const achievementsSlice = createSlice({
  name: "achievements",
  initialState,

  reducers: {
    unlockAchievement: (state, action) => {
      const achievement = action.payload;

      const exists = state.unlockedAchievements.some(
        item => item.id === achievement.id
      );

      if (!exists) {
        state.unlockedAchievements.push(achievement);
      }
    },

    checkAchievements: (state, action) => {
      const streakDays = action.payload;

      state.milestones.forEach(milestone => {
        const alreadyUnlocked = state.unlockedAchievements.some(
          item => item.id === milestone.id
        );

        if (
          streakDays >= milestone.days &&
          !alreadyUnlocked
        ) {
          state.unlockedAchievements.push({
            ...milestone,
            unlockedAt: new Date().toISOString()
          });
        }
      });
    },

    setUnlockedAchievements: (state, action) => {
      state.unlockedAchievements = Array.isArray(action.payload)
        ? action.payload
        : [];
    },

    resetAchievements: (state) => {
      state.unlockedAchievements = [];
    }
  }
});

export const {
  unlockAchievement,
  checkAchievements,
  setUnlockedAchievements,
  resetAchievements
} = achievementsSlice.actions;

export default achievementsSlice.reducer;
