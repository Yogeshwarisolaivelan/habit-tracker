import {
  Routes,
  Route,
  Navigate
} from "react-router-dom";



import { useUser } from "./context/UserContext";
import NotFoundPage from "./pages/NotFoundPage";

import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import HabitDetailsPage from "./pages/HabitDetailsPage";

import Layout from "./components/Layout";

function App() {
  const { isLoggedIn } = useUser();

  return (
    <Routes>

      {/* Login page */}
      <Route
        path="/login"
        element={
          isLoggedIn
            ? <Navigate to="/dashboard" replace />
            : <LoginPage />
        }
      />

      {/* Common layout for logged-in pages */}
      <Route
        element={
          isLoggedIn
            ? <Layout />
            : <Navigate to="/login" replace />
        }
      >

        {/* Dashboard page */}
        <Route
          path="/dashboard"
          element={<DashboardPage />}
        />

        {/* Analytics page */}
        <Route
          path="/analytics"
          element={<AnalyticsPage />}
        />

        {/* Habit Details page */}
        <Route
          path="/habit/:id"
          element={<HabitDetailsPage />}
        />

      </Route>

      {/* Default page */}
      <Route
        path="/"
        element={
          <Navigate
            to={isLoggedIn ? "/dashboard" : "/login"}
            replace
          />
        }
      />

      {/* Unknown URL */}
      <Route
  path="*"
  element={<NotFoundPage />}
/>

    </Routes>
  );
}

export default App;