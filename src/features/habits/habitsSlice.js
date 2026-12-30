
import { createSlice } from "@reduxjs/toolkit";

// Default habit colour
const DEFAULT_COLOR = "#6366f1";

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

// Normalize completion dates and remove duplicates
function normalizeDates(dates) {
  if (!Array.isArray(dates)) return [];

  return [...new Set(dates.filter(isValidDate))].sort();
}

// Validate habit colour
function normalizeColor(color) {
  return (
    typeof color === "string" &&
    /^#[0-9a-fA-F]{6}$/.test(color)
  )
    ? color
    : DEFAULT_COLOR;
}

// Normalize individual habit data
function normalizeHabit(habit) {
  if (
    !habit ||
    habit.id === undefined ||
    habit.id === null ||
    typeof habit.name !== "string" ||
    !habit.name.trim()
  ) {
    return null;
  }

  return {
    ...habit,
    name: habit.name.trim(),

    description:
      typeof habit.description === "string"
        ? habit.description.trim()
        : "",

    color: normalizeColor(habit.color),

    completedDates: normalizeDates(habit.completedDates)
  };
}

const initialState = {
  habits: []
};

const habitsSlice = createSlice({
  name: "habits",
  initialState,

  reducers: {
    // ADD HABIT
    addHabit: (state, action) => {
      const habit = normalizeHabit(action.payload);

      if (!habit) return;

      const duplicate = state.habits.some(
        item => String(item.id) === String(habit.id)
      );

      if (duplicate) return;

      state.habits.push(habit);
    },

    // DELETE HABIT
    deleteHabit: (state, action) => {
      state.habits = state.habits.filter(
        habit => String(habit.id) !== String(action.payload)
      );
    },

    // EDIT HABIT
    editHabit: (state, action) => {
      const {
        id,
        name,
        description,
        color
      } = action.payload || {};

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

      if (color !== undefined) {
        habit.color = normalizeColor(color);
      }
    },

    // LOAD / REPLACE HABITS
    setHabits: (state, action) => {
      if (!Array.isArray(action.payload)) {
        state.habits = [];
        return;
      }

      const uniqueHabits = new Map();

      action.payload.forEach(item => {
        const habit = normalizeHabit(item);

        if (habit) {
          uniqueHabits.set(String(habit.id), habit);
        }
      });

      state.habits = Array.from(uniqueHabits.values());
    },

    // COMPLETE / UNDO HABIT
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
