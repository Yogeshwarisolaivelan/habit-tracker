
import { Outlet, useNavigate } from "react-router-dom";

import { useSelector, useDispatch } from "react-redux";
import { useUser } from "../context/UserContext";

import useToday from "../hooks/useToday";

import Header from "./Header";

import { logout } from "../features/auth/authSlice";
import { setHabits } from "../features/habits/habitsSlice";
import { clearTrackingRecords } from "../features/tracking/trackingSlice";
import { resetAchievements } from "../features/achievements/achievementsSlice";

import {
  saveUserHabits,
  saveUserAchievements
} from "../app/localStorage";

import "../App.css";

function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const habits = useSelector(state => state.habits.habits);

  const achievements = useSelector(
    state => state.achievements.unlockedAchievements
  );

  const { currentUser } = useUser();

  const today = useToday();

  function handleLogout() {
    if (currentUser?.email) {
      // Save current user's data
      saveUserHabits(currentUser.email, habits);

      saveUserAchievements(
        currentUser.email,
        achievements
      );
    }

    // Remove login session
    localStorage.removeItem("habitCurrentUser");

    // Clear user-specific Redux data
    dispatch(setHabits([]));
    dispatch(clearTrackingRecords());
    dispatch(resetAchievements());

    // Clear authentication
    dispatch(logout());

    // Navigate to login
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
