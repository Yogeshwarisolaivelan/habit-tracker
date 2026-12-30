
import { useUser } from "../context/UserContext";
import { useTheme } from "../context/ThemeContext";
import { NavLink } from "react-router-dom";

function Header({ today, onLogout }) {
  const { currentUser } = useUser();
  const { theme, toggleTheme } = useTheme();

  const navClass = ({ isActive }) =>
    `inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200 ${
      isActive
        ? "bg-indigo-600 text-white shadow-md"
        : "bg-slate-100 text-slate-700 hover:bg-indigo-100 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600"
    }`;

  return (
    <header className="w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-6 lg:p-8">

      {/* BRAND AND THEME */}
      <div className="flex w-full flex-col items-center justify-between gap-4 sm:flex-row">

        <div className="text-center sm:text-left">
          <h1 className="text-2xl font-bold text-indigo-700 dark:text-indigo-300 sm:text-3xl">
            Habit Tracker 🎯
          </h1>

          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            Build better habits, one day at a time.
          </p>
        </div>

        <button
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-indigo-200 dark:hover:bg-slate-600"
          onClick={toggleTheme}
          type="button"
        >
          {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
        </button>
      </div>

      {/* NAVIGATION */}
      <nav className="my-5 flex w-full flex-wrap items-center justify-center gap-3">
        <NavLink to="/dashboard" className={navClass}>
          🏠 Dashboard
        </NavLink>

        <NavLink to="/analytics" className={navClass}>
          📊 Analytics
        </NavLink>
      </nav>

      {/* USER INFORMATION */}
      <div className="flex w-full flex-col items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-700 sm:flex-row">

        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 sm:text-base">
          Welcome, {currentUser?.name}! 👋
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">

          <p className="text-sm font-medium text-slate-600 dark:text-slate-300 sm:text-base">
            📅 Today: {today}
          </p>

          <button
            className="inline-flex items-center justify-center rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 dark:focus:ring-offset-slate-800"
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
