
import { useParams, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useMemo, useEffect, useState } from "react";

import { useUser } from "../context/UserContext";
import useToday from "../hooks/useToday";
import HabitCalendar from "../features/habits/HabitCalendar";
import LoadingSpinner from "../components/LoadingSpinner";

import { setHabits } from "../features/habits/habitsSlice";
import { loadUserHabits } from "../app/localStorage";

// Convert a valid YYYY-MM-DD date into a UTC day number.
function getDayNumber(dateString) {
  if (
    typeof dateString !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateString)
  ) {
    return null;
  }

  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return Math.floor(date.getTime() / 86400000);
}

function HabitDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();

  const habits = useSelector(
    state => state.habits.habits || []
  );

  const { currentUser } = useUser();
  const today = useToday();

  const [isLoading, setIsLoading] = useState(true);

  // Load the logged-in user's habits.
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

  // Find selected habit.
  const habit = habits.find(
    item => String(item.id) === String(id)
  );

  const completedDates = Array.isArray(habit?.completedDates)
    ? habit.completedDates
    : [];

  // Calculate streaks and completion count.
  const stats = useMemo(() => {
    const todayNumber = getDayNumber(today);

    if (todayNumber === null) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        totalCompletions: 0
      };
    }

    const uniqueDates = [
      ...new Set(
        completedDates.filter(date => {
          const dayNumber = getDayNumber(date);

          return (
            dayNumber !== null &&
            dayNumber <= todayNumber
          );
        })
      )
    ];

    const dayNumbers = uniqueDates
      .map(getDayNumber)
      .sort((a, b) => a - b);

    const completedDays = new Set(dayNumbers);

    // Current streak can end today or yesterday.
    let currentStreak = 0;

    let checkDay = completedDays.has(todayNumber)
      ? todayNumber
      : todayNumber - 1;

    while (completedDays.has(checkDay)) {
      currentStreak++;
      checkDay--;
    }

    // Calculate longest consecutive streak.
    let longestStreak = 0;
    let streak = 0;
    let previousDay = null;

    dayNumbers.forEach(day => {
      if (
        previousDay !== null &&
        day === previousDay + 1
      ) {
        streak++;
      } else {
        streak = 1;
      }

      longestStreak = Math.max(longestStreak, streak);
      previousDay = day;
    });

    return {
      currentStreak,
      longestStreak,
      totalCompletions: uniqueDates.length
    };
  }, [completedDates, today]);

  if (isLoading) {
    return (
      <LoadingSpinner message="Loading habit details..." />
    );
  }

  if (!habit) {
    return (
      <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 text-[var(--text-color)] sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-[var(--heading-color)]">
          Habit not found
        </h2>

        <Link
          to="/dashboard"
          className="inline-flex font-semibold text-indigo-600 underline underline-offset-4 transition-colors hover:text-indigo-800 dark:text-indigo-400"
        >
          Back to Dashboard
        </Link>
      </main>
    );
  }

  const achievements = [
    { days: 3, title: "🥉 3 Day Streak" },
    { days: 7, title: "🥈 7 Day Streak" },
    { days: 14, title: "🏅 14 Day Streak" },
    { days: 30, title: "🥇 30 Day Streak" }
  ];

  const completedToday = completedDates.includes(today);

  const unlockedAchievements = achievements.filter(
    item => stats.longestStreak >= item.days
  );

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 text-[var(--text-color)] sm:px-6 lg:px-8">

      {/* Back navigation */}
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 rounded-lg font-semibold text-indigo-600 underline underline-offset-4 transition-colors hover:text-indigo-800 dark:text-indigo-400"
      >
        ← Back to Dashboard
      </Link>

      {/* Habit information */}
      <section className="space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] p-5 shadow-sm sm:p-7">
        <h2 className="text-2xl font-bold text-[var(--heading-color)] sm:text-3xl">
          🎯 Habit Details
        </h2>

        <h3 className="text-xl font-semibold text-[var(--heading-color)]">
          {habit.name}
        </h3>

        <p className="text-sm leading-relaxed text-[var(--muted-color)] sm:text-base">
          {habit.description || "No description"}
        </p>

        <p className="font-semibold">
          Status:{" "}
          <span
            className={
              completedToday
                ? "text-green-600 dark:text-green-400"
                : "text-amber-600 dark:text-amber-400"
            }
          >
            {completedToday
              ? "Completed Today ✅"
              : "Pending ⏳"}
          </span>
        </p>
      </section>

      {/* Habit statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-[var(--muted-color)]">
            Current Streak
          </h3>

          <p className="mt-2 text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            {stats.currentStreak} days
          </p>
        </div>

        <div className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-[var(--muted-color)]">
            Longest Streak
          </h3>

          <p className="mt-2 text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            {stats.longestStreak} days
          </p>
        </div>

        <div className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-[var(--muted-color)]">
            Total Completions
          </h3>

          <p className="mt-2 text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            {stats.totalCompletions}
          </p>
        </div>

      </section>

      {/* Completion calendar */}
      <section className="space-y-4 rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] p-4 shadow-sm sm:p-6">
        <h3 className="text-lg font-bold text-[var(--heading-color)] sm:text-xl">
          📅 Completion History
        </h3>

        <HabitCalendar completedDates={completedDates} />
      </section>

      {/* Achievements */}
      <section className="space-y-4 rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] p-4 shadow-sm sm:p-6">
        <h3 className="text-lg font-bold text-[var(--heading-color)] sm:text-xl">
          🏆 Achievements
        </h3>

        {unlockedAchievements.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {unlockedAchievements.map(item => (
              <span
                key={item.days}
                className="inline-flex items-center rounded-full border border-violet-200 bg-violet-100 px-3 py-2 text-xs font-bold text-violet-800 dark:border-violet-700 dark:bg-violet-950 dark:text-violet-200 sm:text-sm"
              >
                {item.title}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[var(--muted-color)]">
            Your first badge is 3 days away!
          </p>
        )}

      </section>

    </main>
  );
}

export default HabitDetailsPage;
