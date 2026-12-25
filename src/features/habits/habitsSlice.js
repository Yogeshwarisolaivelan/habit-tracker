
import { createSlice } from "@reduxjs/toolkit";

// Validate date format and actual calendar date
function isValidDate(date) {
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
}

// Normalize and remove duplicate completion dates
function normalizeDates(dates) {
  if (!Array.isArray(dates)) return [];

  return [...new Set(dates.filter(isValidDate))].sort();
}

const initialState = {
  habits: []
};

const habitsSlice = createSlice({
  name: "habits",
  initialState,

  reducers: {
    // Add a new habit
    addHabit: (state, action) => {
      const habit = action.payload;

      if (
        !habit ||
        habit.id === undefined ||
        habit.id === null ||
        typeof habit.name !== "string" ||
        !habit.name.trim()
      ) {
        return;
      }

      const duplicate = state.habits.some(
        item => String(item.id) === String(habit.id)
      );

      if (duplicate) return;

      state.habits.push({
        ...habit,
        name: habit.name.trim(),
        description:
          typeof habit.description === "string"
            ? habit.description.trim()
            : "",
        color:
          typeof habit.color === "string" && habit.color.trim()
            ? habit.color
            : "#6366f1",
        completedDates: normalizeDates(habit.completedDates)
      });
    },

    // Delete a habit
    deleteHabit: (state, action) => {
      state.habits = state.habits.filter(
        habit => String(habit.id) !== String(action.payload)
      );
    },

    // Edit an existing habit
    editHabit: (state, action) => {
      const { id, name, description, color } = action.payload || {};

      const habit = state.habits.find(
        item => String(item.id) === String(id)
      );

      if (!habit || typeof name !== "string" || !name.trim()) {
        return;
      }

      habit.name = name.trim();

      if (typeof description === "string") {
        habit.description = description.trim();
      }

      if (typeof color === "string" && color.trim()) {
        habit.color = color;
      }
    },

    // Load habits safely
    setHabits: (state, action) => {
      if (!Array.isArray(action.payload)) {
        state.habits = [];
        return;
      }

      const uniqueHabits = new Map();

      action.payload.forEach(habit => {
        if (
          !habit ||
          habit.id === undefined ||
          habit.id === null ||
          typeof habit.name !== "string" ||
          !habit.name.trim()
        ) {
          return;
        }

        uniqueHabits.set(String(habit.id), {
          ...habit,
          name: habit.name.trim(),
          description:
            typeof habit.description === "string"
              ? habit.description.trim()
              : "",
          color:
            typeof habit.color === "string" && habit.color.trim()
              ? habit.color
              : "#6366f1",
          completedDates: normalizeDates(habit.completedDates)
        });
      });

      state.habits = Array.from(uniqueHabits.values());
    },

    // Toggle daily completion
    toggleHabit: (state, action) => {
      const { id, date } = action.payload || {};

      if (!isValidDate(date)) return;

      const habit = state.habits.find(
        item => String(item.id) === String(id)
      );

      if (!habit) return;

      if (!Array.isArray(habit.completedDates)) {
        habit.completedDates = [];
      }

      if (habit.completedDates.includes(date)) {
        habit.completedDates = habit.completedDates.filter(
          item => item !== date
        );
      } else {
        habit.completedDates.push(date);
        habit.completedDates.sort();
      }
    }
  }
});

export const {
  addHabit,
  deleteHabit,
  editHabit,
  toggleHabit,
  setHabits
} = habitsSlice.actions;

export default habitsSlice.reducer;
