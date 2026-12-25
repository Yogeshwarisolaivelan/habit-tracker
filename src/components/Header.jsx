
import { useUser } from "../context/UserContext";
import { useTheme } from "../context/ThemeContext";
import { NavLink } from "react-router-dom";

function Header({ today, onLogout }) {
  const { currentUser } = useUser();
  const { theme, toggleTheme } = useTheme();

  const navClass = ({ isActive }) =>
    `nav-link inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
      isActive ? "active" : ""
    }`;

  return (
    <header className="header flex w-full flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8">

      {/* TOP ROW: BRAND + THEME */}
      <div className="flex w-full flex-col items-center justify-between gap-4 sm:flex-row">

        {/* BRAND */}
        <div className="flex flex-col items-center text-center sm:items-start sm:text-left">
          <h1 className="text-2xl font-bold sm:text-3xl">
            Habit Tracker 🎯
          </h1>

          <p className="text-sm sm:text-base">
            Build better habits, one day at a time.
          </p>
        </div>

        {/* THEME TOGGLE */}
        <button
          className="theme-toggle inline-flex items-center justify-center gap-2"
          onClick={toggleTheme}
          type="button"
        >
          {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
        </button>
      </div>

      {/* MIDDLE ROW: NAVIGATION */}
      <nav className="flex w-full flex-wrap items-center justify-center gap-3">
        <NavLink to="/dashboard" className={navClass}>
          <span>🏠</span>
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/analytics" className={navClass}>
          <span>📊</span>
          <span>Analytics</span>
        </NavLink>
      </nav>

      {/* BOTTOM ROW: WELCOME + DATE + LOGOUT */}
      <div className="flex w-full flex-col items-center justify-between gap-3 sm:flex-row">

        {/* WELCOME */}
        <p className="text-sm font-semibold sm:text-base">
          Welcome, {currentUser?.name}! 👋
        </p>

        {/* DATE AND LOGOUT */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <p className="text-sm font-medium sm:text-base">
            📅 Today: {today}
          </p>

          <button
            className="delete-btn inline-flex items-center justify-center"
            onClick={onLogout}
            type="button"
          >
            Logout
          </button>
        </div>
      </div>

    </header>
  );
}

export default Header;
