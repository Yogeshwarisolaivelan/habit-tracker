
import { createSlice } from "@reduxjs/toolkit";

// Safely load previously logged-in user
function getSavedUser() {
  try {
    const savedUser = localStorage.getItem("habitCurrentUser");

    if (!savedUser) return null;

    const parsedUser = JSON.parse(savedUser);

    if (
      !parsedUser ||
      typeof parsedUser !== "object" ||
      typeof parsedUser.email !== "string" ||
      !parsedUser.email.trim()
    ) {
      return null;
    }

    // Never keep passwords in Redux user state
    const { password, ...safeUser } = parsedUser;

    return safeUser;

  } catch (error) {
    console.error("Error loading user:", error);
    return null;
  }
}

// Initial state
const initialState = {
  currentUser: getSavedUser(),
  isLoggedIn: !!getSavedUser()
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    // Login
    login: (state, action) => {
      const user = action.payload;

      if (
        !user ||
        typeof user.email !== "string" ||
        !user.email.trim()
      ) {
        return;
      }

      const { password, ...safeUser } = user;

      state.currentUser = safeUser;
      state.isLoggedIn = true;
    },

    // Logout
    logout: state => {
      state.currentUser = null;
      state.isLoggedIn = false;
    }
  }
});

// Export actions
export const {
  login,
  logout
} = authSlice.actions;

// Export reducer
export default authSlice.reducer;
