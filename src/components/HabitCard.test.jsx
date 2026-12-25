
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, test, expect, vi } from "vitest";

import HabitCard from "./HabitCard";

describe("HabitCard Component", () => {
  const habit = {
    id: 1,
    name: "Reading",
    description: "Read for 20 minutes"
  };

  const onToggle = vi.fn();
  const onEdit = vi.fn();
  const onDelete = vi.fn();

  function renderHabitCard() {
    return render(
      <MemoryRouter>
        <HabitCard
          habit={habit}
          completedToday={false}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </MemoryRouter>
    );
  }

  test("should display habit name and description", () => {
    renderHabitCard();

    expect(screen.getByText("Reading")).toBeInTheDocument();
    expect(screen.getByText("Read for 20 minutes")).toBeInTheDocument();
  });

  test("should call onToggle when Complete is clicked", () => {
    renderHabitCard();

    fireEvent.click(screen.getByText("Complete"));

    expect(onToggle).toHaveBeenCalledWith(1);
  });

  test("should call onEdit when Edit is clicked", () => {
    renderHabitCard();

    fireEvent.click(screen.getByText("Edit"));

    expect(onEdit).toHaveBeenCalledWith(habit);
  });

  test("should call onDelete when Delete is clicked", () => {
    renderHabitCard();

    fireEvent.click(screen.getByText("Delete"));

    expect(onDelete).toHaveBeenCalledWith(1);
  });
});
