
import { useUser } from "../context/UserContext";
import { useTheme } from "../context/ThemeContext";
import { NavLink } from "react-router-dom";

function Header({ today, onLogout }) {
  const { currentUser } = useUser();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="header">
      <h1>Habit Tracker 🎯</h1>

      <p>Build better habits, one day at a time.</p>

      <p>Welcome, {currentUser?.name}! 👋</p>

      <p>📅 Today: {today}</p>

      <nav className="navigation">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          🏠 Dashboard
        </NavLink>

        <NavLink
          to="/analytics"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          📊 Analytics
        </NavLink>
      </nav>

      <div className="header-actions">
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          type="button"
        >
          {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
        </button>

        <button
          className="delete-btn"
          onClick={onLogout}
          type="button"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default Header;
