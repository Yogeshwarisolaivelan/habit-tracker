
import { Outlet, useNavigate } from "react-router-dom";

import { useSelector, useDispatch } from "react-redux";
import { useUser } from "../context/UserContext";

import useToday from "../hooks/useToday";

import Header from "./Header";

import { logout } from "../features/auth/authSlice";
import { setHabits } from "../features/habits/habitsSlice";
import { clearTrackingRecords } from "../features/tracking/trackingSlice";
import { resetAchievements } from "../features/achievements/achievementsSlice";

import { saveUserHabits } from "../app/localStorage";

import "../App.css";

function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Get current habits from Redux
  const habits = useSelector(state => state.habits.habits);

  // Get logged-in user
  const { currentUser } = useUser();

  // Get today's date
  const today = useToday();

  // Logout handler
  function handleLogout() {
    // Save current user's habits before logout
    if (currentUser?.email) {
      saveUserHabits(currentUser.email, habits);
    }

    // Remove saved login session
    localStorage.removeItem("habitCurrentUser");

    // Clear user-specific Redux data
    dispatch(setHabits([]));
    dispatch(clearTrackingRecords());
    dispatch(resetAchievements());

    // Clear authentication state
    dispatch(logout());

    // Navigate to login page
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-container">
      <Header
        today={today}
        onLogout={handleLogout}
      />

      <Outlet />
    </div>
  );
}

export default Layout;
