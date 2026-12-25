import { useParams, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useMemo, useEffect, useState } from "react";

import { useUser } from "../context/UserContext";
import useToday from "../hooks/useToday";
import HabitCalendar from "../features/habits/HabitCalendar";
import LoadingSpinner from "../components/LoadingSpinner";

import { setHabits } from "../features/habits/habitsSlice";
import { loadUserHabits } from "../app/localStorage";

function HabitDetailsPage() {
  const { id } = useParams();

  const dispatch = useDispatch();

  const habits = useSelector(state => state.habits.habits);

  const { currentUser } = useUser();

  const today = useToday();

  const [isLoading, setIsLoading] = useState(true);

  // Load the logged-in user's habits when this page opens
  useEffect(() => {
    const email = currentUser?.email;

    setIsLoading(true);

    if (!email) {
      dispatch(setHabits([]));
      setIsLoading(false);
      return;
    }

    const savedHabits = loadUserHabits(email);

    dispatch(setHabits(savedHabits));

    setIsLoading(false);

  }, [currentUser?.email, dispatch]);

  // Find selected habit
  const habit = habits.find(
    item => String(item.id) === String(id)
  );

  const completedDates = habit?.completedDates || [];

  // Calculate current streak
  const currentStreak = useMemo(() => {
    let streak = 0;

    const date = new Date(today + "T00:00:00");

    const completed = new Set(completedDates);

    while (completed.has(date.toLocaleDateString("en-CA"))) {
      streak++;

      date.setDate(date.getDate() - 1);
    }

    return streak;

  }, [completedDates, today]);

  // Calculate longest streak
  const longestStreak = useMemo(() => {
    const dates = [...completedDates].sort();

    let longest = 0;
    let current = 0;
    let previous = null;

    dates.forEach(date => {
      const currentDate = new Date(date + "T00:00:00");

      if (
        previous &&
        (currentDate - previous) / 86400000 === 1
      ) {
        current++;
      } else {
        current = 1;
      }

      longest = Math.max(longest, current);

      previous = currentDate;
    });

    return longest;

  }, [completedDates]);

  // Wait until saved habits are loaded
  if (isLoading) {
    return <LoadingSpinner message="Loading habit details..." />;
  }

  // Show message only if habit genuinely does not exist
  if (!habit) {
    return (
      <div className="dashboard">
        <h2>Habit not found</h2>

        <Link to="/dashboard">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const achievements = [
    { days: 3, title: "🥉 3 Day Streak" },
    { days: 7, title: "🥈 7 Day Streak" },
    { days: 30, title: "🥇 30 Day Streak" }
  ];

  return (
    <div className="dashboard">

      <Link to="/dashboard">
        ← Back to Dashboard
      </Link>

      <h2>🎯 Habit Details</h2>

      <h3>{habit.name}</h3>

      <p>
        {habit.description || "No description"}
      </p>

      <p>
        Status:{" "}
        {completedDates.includes(today)
          ? "Completed Today ✅"
          : "Pending ⏳"}
      </p>

      <div className="dashboard-stats">

        <div>
          <h3>Current Streak</h3>
          <p>{currentStreak} days</p>
        </div>

        <div>
          <h3>Longest Streak</h3>
          <p>{longestStreak} days</p>
        </div>

        <div>
          <h3>Total Completions</h3>
          <p>{completedDates.length}</p>
        </div>

      </div>

      <div className="calendar-section">

        <h3>📅 Completion History</h3>

        <HabitCalendar
          completedDates={completedDates}
        />

      </div>

      <div className="achievements">

        <h3>🏆 Achievements</h3>

        {achievements
          .filter(item => longestStreak >= item.days)
          .map(item => (
            <span
              className="achievement-badge"
              key={item.days}
            >
              {item.title}
            </span>
          ))}

        {longestStreak < 3 && (
          <p>Your first badge is 3 days away!</p>
        )}

      </div>

    </div>
  );
}

export default HabitDetailsPage;