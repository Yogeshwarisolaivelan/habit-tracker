import { createSlice } from "@reduxjs/toolkit";

// Initial state
const initialState = {
  habits: [
    {
      id: 1,
      name: "Reading",
      description: "Read 10 pages daily",
      completedDates: []
    },
    {
      id: 2,
      name: "Coding",
      description: "Practice coding daily",
      completedDates: []
    }
  ]
};

const habitsSlice = createSlice({
  name: "habits",
  initialState,

  reducers: {

    // Add a new habit
    addHabit: (state, action) => {
      const newHabit = {
        ...action.payload,
        completedDates: Array.isArray(action.payload.completedDates)
          ? action.payload.completedDates
          : []
      };

      state.habits.push(newHabit);
    },

    // Delete a habit
    deleteHabit: (state, action) => {
      state.habits = state.habits.filter(
        habit => habit.id !== action.payload
      );
    },

    // Edit an existing habit
    editHabit: (state, action) => {
      const { id, name, description } = action.payload;

      const habit = state.habits.find(
        habit => habit.id === id
      );

      if (habit) {
        habit.name = name;
        habit.description = description;
      }
    },

    // Load habits safely
    setHabits: (state, action) => {
      state.habits = Array.isArray(action.payload)
        ? action.payload.map(habit => ({
            ...habit,
            completedDates: Array.isArray(habit.completedDates)
              ? habit.completedDates
              : []
          }))
        : [];
    },

    // Toggle daily completion
    toggleHabit: (state, action) => {
      const { id, date } = action.payload;

      const habit = state.habits.find(
        habit => habit.id === id
      );

      if (habit && date) {

        if (!Array.isArray(habit.completedDates)) {
          habit.completedDates = [];
        }

        if (habit.completedDates.includes(date)) {
          habit.completedDates = habit.completedDates.filter(
            d => d !== date
          );
        } else {
          habit.completedDates.push(date);
        }
      }
    }

  }
});

// Export actions
export const {
  addHabit,
  deleteHabit,
  editHabit,
  toggleHabit,
  setHabits
} = habitsSlice.actions;

// Export reducer
export default habitsSlice.reducer;