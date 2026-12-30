import { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSelector, useDispatch, useStore } from "react-redux";

import { useUser } from "../context/UserContext";
import { useToast } from "../context/ToastContext";

import {
  addHabit,
  deleteHabit,
  editHabit,
  toggleHabit,
  setHabits
} from "../features/habits/habitsSlice";

import {
  setTrackingRecords,
  addTrackingRecord
} from "../features/tracking/trackingSlice";

import {
  checkAchievements,
  resetAchievements,
  setUnlockedAchievements
} from "../features/achievements/achievementsSlice";

import {
  loadUserHabits,
  saveUserHabits,
  loadUserAchievements,
  saveUserAchievements
} from "../app/localStorage";

import HabitCard from "../components/HabitCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ConfirmModal from "../components/ConfirmModal";
import HabitCalendar from "../features/habits/HabitCalendar";

const DEFAULT_COLOR = "#6366f1";

// Achievement milestones
const ACHIEVEMENTS = [
  { id: 1, days: 3, title: "🥉 3 Day Starter" },
  { id: 2, days: 7, title: "🥈 7 Day Warrior" },
  { id: 3, days: 14, title: "🥇 14 Day Champion" },
  { id: 4, days: 30, title: "🏆 30 Day Master" }
];

// Get today's local date
function getToday() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Validate habit name: English letters and single spaces only
function isValidHabitName(name) {
  return /^[A-Za-z]+(?: [A-Za-z]+)*$/.test(name.trim());
}

// Validate completion dates
function getValidDates(dates) {
  if (!Array.isArray(dates)) return [];

  return [
    ...new Set(
      dates.filter(date => {
        if (
          typeof date !== "string" ||
          !/^\d{4}-\d{2}-\d{2}$/.test(date)
        ) {
          return false;
        }

        const parsed = new Date(`${date}T00:00:00Z`);

        return (
          !Number.isNaN(parsed.getTime()) &&
          parsed.toISOString().slice(0, 10) === date
        );
      })
    )
  ].sort();
}

// Convert date into a UTC calendar-day number
function getDayNumber(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);

  return Math.floor(
    Date.UTC(year, month - 1, day) / 86400000
  );
}

// Convert habits into tracking records
function createTrackingRecords(habits) {
  return habits.flatMap(habit =>
    getValidDates(habit.completedDates).map(date => ({
      habitId: habit.id,
      date,
      completed: true
    }))
  );
}

// Calculate longest streak
function calculateStreak(dates) {
  const todayNumber = getDayNumber(getToday());

  const sortedDates = getValidDates(dates).filter(
    date => getDayNumber(date) <= todayNumber
  );

  if (sortedDates.length === 0) return 0;

  let longest = 1;
  let current = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const difference =
      getDayNumber(sortedDates[i]) -
      getDayNumber(sortedDates[i - 1]);

    if (difference === 1) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }

  return longest;
}

// Calculate current streak
function calculateCurrentStreak(dates, today = getToday()) {
  const completed = new Set(getValidDates(dates));

  if (completed.size === 0) return 0;

  const todayNumber = getDayNumber(today);

  let checkDay = completed.has(today)
    ? todayNumber
    : todayNumber - 1;

  let streak = 0;

  while (true) {
    const date = new Date(checkDay * 86400000)
      .toISOString()
      .slice(0, 10);

    if (!completed.has(date)) break;

    streak++;
    checkDay--;
  }

  return streak;
}

// Normalize saved habits
function normalizeHabits(habits) {
  if (!Array.isArray(habits)) return [];

  return habits
    .filter(
      habit =>
        habit &&
        habit.id !== undefined &&
        habit.id !== null &&
        typeof habit.name === "string" &&
        habit.name.trim()
    )
    .map(habit => ({
      ...habit,
      name: habit.name.trim(),
      description:
        typeof habit.description === "string"
          ? habit.description.trim()
          : "",
      color:
        typeof habit.color === "string" &&
        /^#[0-9a-fA-F]{6}$/.test(habit.color)
          ? habit.color
          : DEFAULT_COLOR,
      completedDates: getValidDates(habit.completedDates)
    }));
}

function DashboardPage() {
  const dispatch = useDispatch();
  const store = useStore();

  const habits = useSelector(state => state.habits.habits);

  const unlockedAchievements = useSelector(
    state => state.achievements.unlockedAchievements
  );

  const { currentUser } = useUser();
  const { showToast } = useToast();

  // Today's date
  const [today, setToday] = useState(getToday);

  useEffect(() => {
    const interval = setInterval(() => {
      const currentDate = getToday();

      setToday(previous =>
        previous === currentDate ? previous : currentDate
      );
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Form state
  const [habitName, setHabitName] = useState("");
  const [description, setDescription] = useState("");
  const [habitColor, setHabitColor] = useState(DEFAULT_COLOR);

  // Search, filter and sort
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");

  // Edit state
  const [editId, setEditId] = useState(null);

  const formRef = useRef(null);

  // Persistence state
  const [loadedUserEmail, setLoadedUserEmail] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Delete confirmation state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [habitToDelete, setHabitToDelete] = useState(null);

  // Load user data
  useEffect(() => {
    const email = currentUser?.email;

    setIsLoading(true);
    setLoadedUserEmail(null);

    dispatch(resetAchievements());

    if (email) {
      const savedHabits = normalizeHabits(
        loadUserHabits(email)
      );

      const savedAchievements = loadUserAchievements(email);

      dispatch(setHabits(savedHabits));

      dispatch(
        setTrackingRecords(
          createTrackingRecords(savedHabits)
        )
      );

      dispatch(setUnlockedAchievements(savedAchievements));

      setLoadedUserEmail(email);
    } else {
      dispatch(setHabits([]));
      dispatch(setTrackingRecords([]));
      dispatch(setUnlockedAchievements([]));
    }

    setIsLoading(false);
  }, [currentUser?.email, dispatch]);

  // Save habits
  useEffect(() => {
    const email = currentUser?.email;

    if (email && loadedUserEmail === email) {
      saveUserHabits(email, habits);
    }
  }, [habits, currentUser?.email, loadedUserEmail]);

  // Save achievements
  useEffect(() => {
    const email = currentUser?.email;

    if (email && loadedUserEmail === email) {
      saveUserAchievements(email, unlockedAchievements);
    }
  }, [unlockedAchievements, currentUser?.email, loadedUserEmail]);

  // Reset form
  function resetForm() {
    setHabitName("");
    setDescription("");
    setHabitColor(DEFAULT_COLOR);
    setEditId(null);
  }

  // Add or update habit
  function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = habitName.trim();

    if (!trimmedName) {
      showToast("Please enter a habit name!", "error");
      return;
    }

    if (!isValidHabitName(trimmedName)) {
      showToast(
        "Habit name must contain only letters and spaces!",
        "error"
      );
      return;
    }

    if (editId !== null) {
      dispatch(
        editHabit({
          id: editId,
          name: trimmedName,
          description: description.trim(),
          color: habitColor
        })
      );

      showToast("Habit updated successfully! ✨");
    } else {
      dispatch(
        addHabit({
          id: Date.now(),
          name: trimmedName,
          description: description.trim(),
          color: habitColor,
          completedDates: []
        })
      );

      showToast("New habit added successfully! 🎉");
    }

    resetForm();
  }

  // Edit habit
  function handleEdit(habit) {
    setHabitName(habit.name);
    setDescription(habit.description || "");
    setHabitColor(
      /^#[0-9a-fA-F]{6}$/.test(habit.color || "")
        ? habit.color
        : DEFAULT_COLOR
    );

    setEditId(habit.id);

    setTimeout(() => {
      formRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }, 100);

    showToast("Ready to edit your habit! ✏️");
  }

  // Cancel editing
  function handleCancelEdit() {
    resetForm();
    showToast("Editing cancelled.");
  }

  // Open delete confirmation
  function handleDelete(id) {
    const selectedHabit = habits.find(
      habit => String(habit.id) === String(id)
    );

    if (!selectedHabit) return;

    setHabitToDelete(selectedHabit);
    setShowDeleteModal(true);
  }

  // Confirm deletion
  function confirmDelete() {
    if (!habitToDelete) return;

    const remainingHabits = habits.filter(
      habit =>
        String(habit.id) !== String(habitToDelete.id)
    );

    dispatch(deleteHabit(habitToDelete.id));

    dispatch(
      setTrackingRecords(
        createTrackingRecords(remainingHabits)
      )
    );

    if (String(editId) === String(habitToDelete.id)) {
      resetForm();
    }

    showToast("Habit deleted successfully! 🗑️");

    setShowDeleteModal(false);
    setHabitToDelete(null);
  }

  // Cancel deletion
  function cancelDelete() {
    setShowDeleteModal(false);
    setHabitToDelete(null);
  }

  // Toggle habit completion
  function handleToggle(id) {
    const habit = habits.find(
      item => String(item.id) === String(id)
    );

    if (!habit) return;

    const completedDates = getValidDates(
      habit.completedDates
    );

    const alreadyCompleted = completedDates.includes(today);

    const newCompletedStatus = !alreadyCompleted;

    const updatedDates = newCompletedStatus
      ? [...completedDates, today]
      : completedDates.filter(date => date !== today);

    dispatch(toggleHabit({ id, date: today }));

    dispatch(
      addTrackingRecord({
        habitId: id,
        date: today,
        completed: newCompletedStatus
      })
    );

    if (newCompletedStatus) {
      const longestStreak = calculateStreak(updatedDates);

      const previouslyUnlocked = new Set(
        store.getState().achievements.unlockedAchievements.map(
          item => item.id
        )
      );

      dispatch(
        checkAchievements({
          streakDays: longestStreak,
          unlockedAt: new Date().toISOString()
        })
      );

      const newlyUnlocked = store
        .getState()
        .achievements
        .unlockedAchievements
        .filter(
          item => !previouslyUnlocked.has(item.id)
        );

      newlyUnlocked.forEach(achievement => {
        showToast(
          `🏆 Achievement unlocked: ${achievement.title}!`
        );
      });

      if (newlyUnlocked.length === 0) {
        showToast("Great job! Habit completed! 🎉");
      }
    } else {
      showToast("Habit marked as pending!");
    }
  }

  // Today's completion
  const completedHabits = habits.filter(habit =>
    getValidDates(habit.completedDates).includes(today)
  );

  const pendingHabits =
    habits.length - completedHabits.length;

  const progress = habits.length
    ? Math.round(
        (completedHabits.length / habits.length) * 100
      )
    : 0;

  // Search, filter and sort
  const sortedHabits = useMemo(() => {
    let result = habits.filter(habit =>
      habit.name.toLowerCase().includes(search.toLowerCase())
    );

    if (filter === "completed") {
      result = result.filter(habit =>
        getValidDates(habit.completedDates).includes(today)
      );
    }

    if (filter === "pending") {
      result = result.filter(habit =>
        !getValidDates(habit.completedDates).includes(today)
      );
    }

    if (sort === "name") {
      result.sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    if (sort === "newest") {
      result.sort((a, b) => Number(b.id) - Number(a.id));
    }

    return result;
  }, [habits, search, filter, sort, today]);

  if (isLoading) {
    return <LoadingSpinner message="Loading your habits..." />;
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 text-slate-800 dark:text-slate-100 sm:px-6 lg:px-8">

      {/* DASHBOARD HEADING */}
      <header className="space-y-2 text-center sm:text-left">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          Progress Dashboard 🎯
        </h2>

        <p className="text-sm text-slate-600 dark:text-slate-300 sm:text-base">
          Welcome, {currentUser?.name || "User"}!
        </p>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          📅 Today: {today}
        </p>
      </header>

      {/* DASHBOARD SUMMARY */}
      <section
        aria-label="Habit summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {[
          {
            title: "Total Habits",
            value: habits.length,
            icon: "🎯"
          },
          {
            title: "Completed",
            value: completedHabits.length,
            icon: "✅"
          },
          {
            title: "Pending",
            value: pendingHabits,
            icon: "⏳"
          },
          {
            title: "Progress",
            value: `${progress}%`,
            icon: "📈"
          }
        ].map(item => (
          <div
            key={item.title}
            className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <span className="text-2xl">{item.icon}</span>

            <h3 className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {item.title}
            </h3>

            <p className="text-3xl font-bold text-slate-900 dark:text-white">
              {item.value}
            </p>
          </div>
        ))}
      </section>

      {/* TODAY'S PROGRESS */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white sm:text-xl">
            Today's Progress
          </h3>

          <span className="text-sm font-bold text-slate-600 dark:text-slate-300">
            {completedHabits.length}/{habits.length} completed
          </span>
        </div>

        <div
          className="h-4 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Today's habit completion"
        >
          <motion.div
            className="h-full rounded-full bg-indigo-600"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>

        <p className="text-right text-sm font-bold text-indigo-600 dark:text-indigo-400">
          {progress}% completed
        </p>

        {progress === 100 && habits.length > 0 && (
          <motion.div
            className="space-y-2 rounded-xl border border-green-200 bg-green-50 p-5 text-center text-green-800 dark:border-green-800 dark:bg-green-950/40 dark:text-green-200"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
          >
            <h2 className="text-2xl font-bold">
              🎉 Amazing Work!
            </h2>

            <p>All habits completed today!</p>
          </motion.div>
        )}
      </section>

      {/* ADD / EDIT HABIT */}
      <section
        ref={formRef}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-6"
      >
        <div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
            {editId !== null
              ? "Edit Habit ✏️"
              : "Add New Habit ✨"}
          </h3>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {editId !== null
              ? "Update your habit details."
              : "Create a new habit and start building consistency."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="habit-name"
                className="text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Habit name
              </label>

              <input
                id="habit-name"
                className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:focus:ring-indigo-900"
                type="text"
                placeholder="Example: Daily coding"
                value={habitName}
                onChange={event =>
                  setHabitName(event.target.value)
                }
                required
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="habit-description"
                className="text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Description
              </label>

              <input
                id="habit-description"
                className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:focus:ring-indigo-900"
                type="text"
                placeholder="Example: Practise coding daily"
                value={description}
                onChange={event =>
                  setDescription(event.target.value)
                }
              />
            </div>
          </div>

          {/* HABIT COLOUR PICKER */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
            <label
              htmlFor="habit-color"
              className="text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              🎨 Habit colour
            </label>

            <input
              id="habit-color"
              type="color"
              value={habitColor}
              onChange={event =>
                setHabitColor(event.target.value)
              }
              className="h-10 w-14 cursor-pointer rounded-md border border-slate-300 bg-white p-1 dark:border-slate-600 dark:bg-slate-800"
            />

            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {habitColor.toUpperCase()}
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              className="rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 dark:focus:ring-offset-slate-800"
              type="submit"
            >
              {editId !== null ? "Update Habit" : "Add Habit"}
            </button>

            {editId !== null && (
              <button
                className="rounded-lg border border-slate-300 bg-slate-100 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600"
                type="button"
                onClick={handleCancelEdit}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* SEARCH, FILTER AND SORT */}
      <section
        aria-label="Habit search and filters"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <input
          className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:ring-indigo-900 lg:col-span-2"
          type="text"
          placeholder="🔍 Search habits..."
          value={search}
          onChange={event => setSearch(event.target.value)}
          aria-label="Search habits"
        />

        <select
          className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
          value={filter}
          onChange={event => setFilter(event.target.value)}
          aria-label="Filter habits"
        >
          <option value="all">All Habits</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
        </select>

        <select
          className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
          value={sort}
          onChange={event => setSort(event.target.value)}
          aria-label="Sort habits"
        >
          <option value="newest">Newest First</option>
          <option value="name">Name A-Z</option>
        </select>
      </section>

      {/* HABIT CARDS */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            Your Habits
          </h2>

          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            {sortedHabits.length} habits
          </span>
        </div>

        {sortedHabits.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400">
            <p className="text-3xl">📝</p>
            <p className="mt-2 font-medium">
              No matching habits found.
            </p>
            <p className="mt-1 text-sm">
              Try another search or add a new habit.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
            {sortedHabits.map(habit => {
              const completedDates = getValidDates(
                habit.completedDates
              );

              const completedToday =
                completedDates.includes(today);

              const longestStreak =
                calculateStreak(completedDates);

              const currentStreak =
                calculateCurrentStreak(
                  completedDates,
                  today
                );

              return (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  completedToday={completedToday}
                  onToggle={handleToggle}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                >
                  {/* STREAK INFORMATION */}
                  <motion.div
                    className="flex flex-col gap-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-700/50 dark:text-slate-200"
                    key={`${habit.id}-${currentStreak}-${longestStreak}`}
                    initial={{ opacity: 0.5, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                  >
                    <p>
                      ⚡ Current Streak:{" "}
                      <strong>{currentStreak} days</strong>
                    </p>

                    <p>
                      🔥 Longest Streak:{" "}
                      <strong>{longestStreak} days</strong>
                    </p>
                  </motion.div>

                  {/* HABIT CALENDAR */}
                  <div className="space-y-3">
                    <h4 className="font-semibold text-slate-800 dark:text-slate-100">
                      📅 Habit History
                    </h4>

                    <HabitCalendar
                      completedDates={completedDates}
                    />
                  </div>

                  {/* ALL ACHIEVEMENTS */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-semibold text-slate-800 dark:text-slate-100">
                        🏆 Achievements
                      </h4>

                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {
                          ACHIEVEMENTS.filter(
                            achievement =>
                              longestStreak >= achievement.days
                          ).length
                        } / {ACHIEVEMENTS.length} unlocked
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      <AnimatePresence mode="popLayout">
                        {ACHIEVEMENTS.map(achievement => {
                          const isUnlocked =
                            longestStreak >= achievement.days;

                          return (
                            <motion.div
                              key={achievement.id}
                              layout
                              initial={{
                                opacity: 0,
                                y: 8
                              }}
                              animate={{
                                opacity: 1,
                                y: 0
                              }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
                                isUnlocked
                                  ? "border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950/40 dark:text-green-200"
                                  : "border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-700/50 dark:text-slate-400"
                              }`}
                              aria-label={`${achievement.title}: ${
                                isUnlocked ? "Unlocked" : "Locked"
                              }`}
                            >
                              <span className="font-medium">
                                {isUnlocked ? "🏆" : "🔒"}{" "}
                                {achievement.title}
                              </span>

                              <span className="text-xs font-semibold">
                                {isUnlocked
                                  ? "Unlocked"
                                  : `${achievement.days} days`}
                              </span>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  </div>
                </HabitCard>
              );
            })}
          </div>
        )}
      </section>

      {/* DELETE CONFIRMATION */}
      <ConfirmModal
        isOpen={showDeleteModal}
        habitName={habitToDelete?.name}
        onCancel={cancelDelete}
        onConfirm={confirmDelete}
      />

    </main>
  );
}

export default DashboardPage;