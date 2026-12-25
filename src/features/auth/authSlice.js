import { createSlice } from "@reduxjs/toolkit";

// Load previously logged-in user
function getSavedUser() {
  try {
    const savedUser = localStorage.getItem("habitCurrentUser");

    return savedUser ? JSON.parse(savedUser) : null;
  } catch (error) {
    console.error("Error loading user:", error);
    return null;
  }
}

const savedUser = getSavedUser();

const initialState = {
  currentUser: savedUser,
  isLoggedIn: !!savedUser
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    login: (state, action) => {
      state.currentUser = action.payload;
      state.isLoggedIn = true;
    },

    logout: (state) => {
      state.currentUser = null;
      state.isLoggedIn = false;
    }
  }
});

export const { login, logout } = authSlice.actions;

export default authSlice.reducer;