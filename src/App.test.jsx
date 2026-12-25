
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";

function TestComponent() {
  return <h1>Habit Tracker</h1>;
}

describe("Habit Tracker", () => {
  it("should display the heading", () => {
    render(<TestComponent />);

    expect(
      screen.getByText("Habit Tracker")
    ).toBeInTheDocument();
  });
});
