
import { createSlice } from "@reduxjs/toolkit";

// Get local date instead of UTC date
function getToday() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Validate date format and actual calendar date
function isValidDate(date) {
  if (typeof date !== "string") return false;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
}

const initialState = {
  records: [],
  selectedDate: getToday()
};

const trackingSlice = createSlice({
  name: "tracking",
  initialState,

  reducers: {
    // Restore tracking records
    setTrackingRecords: (state, action) => {
      if (!Array.isArray(action.payload)) {
        state.records = [];
        return;
      }

      const uniqueRecords = new Map();

      action.payload.forEach(record => {
        if (
          !record ||
          record.habitId === undefined ||
          record.habitId === null ||
          !isValidDate(record.date) ||
          typeof record.completed !== "boolean"
        ) {
          return;
        }

        const key = `${record.habitId}_${record.date}`;

        uniqueRecords.set(key, {
          habitId: record.habitId,
          date: record.date,
          completed: record.completed
        });
      });

      state.records = Array.from(uniqueRecords.values());
    },

    // Change selected date
    setSelectedDate: (state, action) => {
      if (isValidDate(action.payload)) {
        state.selectedDate = action.payload;
      }
    },

    // Add or update a daily tracking record
    addTrackingRecord: (state, action) => {
      const { habitId, date, completed } = action.payload || {};

      if (
        habitId === undefined ||
        habitId === null ||
        !isValidDate(date) ||
        typeof completed !== "boolean"
      ) {
        return;
      }

      const existingRecord = state.records.find(
        record =>
          record.habitId === habitId &&
          record.date === date
      );

      if (existingRecord) {
        existingRecord.completed = completed;
      } else {
        state.records.push({
          habitId,
          date,
          completed
        });
      }
    },

    // Remove all tracking records
    clearTrackingRecords: state => {
      state.records = [];
      state.selectedDate = getToday();
    },

    // Remove records belonging to one habit
    removeHabitTrackingRecords: (state, action) => {
      state.records = state.records.filter(
        record => record.habitId !== action.payload
      );
    }
  }
});

export const {
  setTrackingRecords,
  setSelectedDate,
  addTrackingRecord,
  clearTrackingRecords,
  removeHabitTrackingRecords
} = trackingSlice.actions;
export default trackingSlice.reducer;
