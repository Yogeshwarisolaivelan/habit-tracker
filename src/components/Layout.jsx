
import { Outlet, useNavigate } from "react-router-dom";

import { useSelector, useDispatch } from "react-redux";
import { useUser } from "../context/UserContext";

import useToday from "../hooks/useToday";

import Header from "./Header";

import { logout } from "../features/auth/authSlice";
import { setHabits } from "../features/habits/habitsSlice";

import { saveUserHabits } from "../app/localStorage";

import "../App.css";

function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const habits = useSelector(state => state.habits.habits);

  const { currentUser } = useUser();

  const today = useToday();

  function handleLogout() {
    if (currentUser?.email) {
      saveUserHabits(currentUser.email, habits);
    }

    localStorage.removeItem("habitCurrentUser");

    dispatch(setHabits([]));
    dispatch(logout());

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
