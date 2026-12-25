
import { render, screen } from "@testing-library/react";
import { describe, test, expect } from "vitest";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter } from "react-router-dom";

import DashboardPage from "./DashboardPage";

import habitsReducer from "../features/habits/habitsSlice";
import authReducer from "../features/auth/authSlice";
import trackingReducer from "../features/tracking/trackingSlice";
import achievementsReducer from "../features/achievements/achievementsSlice";

import { UserProvider } from "../context/UserContext";
import { ToastProvider } from "../context/ToastContext";

describe("DashboardPage Component", () => {
  test("should display dashboard heading", () => {
    const store = configureStore({
      reducer: {
        habits: habitsReducer,
        auth: authReducer,
        tracking: trackingReducer,
        achievements: achievementsReducer
      },
      preloadedState: {
        habits: { habits: [] },
        auth: {
          currentUser: {
            name: "Test User",
            email: "test@example.com"
          },
          isLoggedIn: true
        }
      }
    });

    render(
      <Provider store={store}>
        <UserProvider>
          <ToastProvider>
            <MemoryRouter>
              <DashboardPage />
            </MemoryRouter>
          </ToastProvider>
        </UserProvider>
      </Provider>
    );

    expect(
      screen.getByText("Progress Dashboard 🎯")
    ).toBeInTheDocument();
  });
});
