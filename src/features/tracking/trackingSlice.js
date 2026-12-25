
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  records: [],
  selectedDate: new Date().toISOString().slice(0, 10)
};

const trackingSlice = createSlice({
  name: "tracking",
  initialState,

  reducers: {
    setTrackingRecords: (state, action) => {
      state.records = Array.isArray(action.payload)
        ? action.payload
        : [];
    },

    setSelectedDate: (state, action) => {
      state.selectedDate = action.payload;
    },

    addTrackingRecord: (state, action) => {
      const { habitId, date, completed } = action.payload;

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

    clearTrackingRecords: (state) => {
      state.records = [];
    }
  }
});

export const {
  setTrackingRecords,
  setSelectedDate,
  addTrackingRecord,
  clearTrackingRecords
} = trackingSlice.actions;

export default trackingSlice.reducer;
