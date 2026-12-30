
import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";

import { useSelector, useDispatch } from "react-redux";
import { useUser } from "../context/UserContext";

import useToday from "../hooks/useToday";

import Header from "./Header";

import { logout } from "../features/auth/authSlice";
import { setHabits } from "../features/habits/habitsSlice";
import { clearTrackingRecords } from "../features/tracking/trackingSlice";

import {
  resetAchievements,
  setUnlockedAchievements
} from "../features/achievements/achievementsSlice";

import {
  loadUserHabits,
  saveUserHabits,
  loadUserAchievements,
  saveUserAchievements
} from "../app/localStorage";

function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [loadedUserEmail, setLoadedUserEmail] = useState(null);

  const habits = useSelector(
    state => state.habits.habits
  );

  const achievements = useSelector(
    state => state.achievements.unlockedAchievements
  );

  const { currentUser } = useUser();
  const today = useToday();

  const userEmail = currentUser?.email || null;

  // LOAD USER DATA
  useEffect(() => {
    if (!userEmail) {
      dispatch(setHabits([]));
      dispatch(clearTrackingRecords());
      dispatch(resetAchievements());

      setLoadedUserEmail(null);
      return;
    }

    setLoadedUserEmail(null);

    const savedHabits = loadUserHabits(userEmail);
    const savedAchievements = loadUserAchievements(userEmail);

    dispatch(setHabits(savedHabits));
    dispatch(setUnlockedAchievements(savedAchievements));

    setLoadedUserEmail(userEmail);
  }, [userEmail, dispatch]);

  // LOGOUT
  function handleLogout() {
    if (userEmail) {
      saveUserHabits(userEmail, habits);
      saveUserAchievements(userEmail, achievements);
    }

    localStorage.removeItem("habitCurrentUser");

    dispatch(setHabits([]));
    dispatch(clearTrackingRecords());
    dispatch(resetAchievements());
    dispatch(logout());

    setLoadedUserEmail(null);

    navigate("/login", { replace: true });
  }

  // WAIT UNTIL USER DATA IS LOADED
  if (!userEmail || loadedUserEmail !== userEmail) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[var(--app-bg)] px-4 py-8 text-[var(--text-color)]">
        <p className="animate-pulse text-center text-base font-medium">
          Loading your data...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-[1150px] bg-[var(--app-bg)] px-4 py-6 text-[var(--text-color)] sm:px-5 sm:py-7">
      <Header
        today={today}
        onLogout={handleLogout}
      />

      <main className="w-full">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
