
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";

import { store } from "./app/store";
import App from "./App";

vi.mock("./context/UserContext", () => ({
  useUser: () => ({
    isLoggedIn: false,
  }),
}));

describe("App Routing", () => {
  it("redirects unauthenticated users to login", () => {
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/dashboard"]}>
          <App />
        </MemoryRouter>
      </Provider>
    );

    expect(
      screen.getByRole("heading", {
        name: /habit tracker/i,
      })
    ).toBeInTheDocument();
  });

  it("renders the not found page for unknown routes", () => {
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/unknown-page"]}>
          <App />
        </MemoryRouter>
      </Provider>
    );

    expect(
      screen.getByText(/not found/i)
    ).toBeInTheDocument();
  });
});
