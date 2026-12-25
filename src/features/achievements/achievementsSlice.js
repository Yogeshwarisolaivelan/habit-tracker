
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
    // Unlock a single achievement
    unlockAchievement: (state, action) => {
      const achievement = action.payload;

      if (!achievement || !Number.isInteger(achievement.id)) {
        return;
      }

      const exists = state.unlockedAchievements.some(
        item => item.id === achievement.id
      );

      if (!exists) {
        state.unlockedAchievements.push(achievement);
      }
    },

    // Check and unlock milestone achievements
    checkAchievements: (state, action) => {
      const { streakDays, unlockedAt } = action.payload || {};

      if (
        !Number.isFinite(streakDays) ||
        streakDays < 0
      ) {
        return;
      }

      state.milestones.forEach(milestone => {
        const alreadyUnlocked =
          state.unlockedAchievements.some(
            item => item.id === milestone.id
          );

        if (
          streakDays >= milestone.days &&
          !alreadyUnlocked
        ) {
          state.unlockedAchievements.push({
            ...milestone,
            unlockedAt:
              typeof unlockedAt === "string"
                ? unlockedAt
                : null
          });
        }
      });
    },

    // Restore valid achievements from LocalStorage
    setUnlockedAchievements: (state, action) => {
      state.unlockedAchievements = Array.isArray(action.payload)
        ? action.payload.filter(
            item =>
              item &&
              Number.isInteger(item.id) &&
              typeof item.days === "number" &&
              typeof item.title === "string"
          )
        : [];
    },

    // Clear achievements when switching accounts
    resetAchievements: state => {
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
