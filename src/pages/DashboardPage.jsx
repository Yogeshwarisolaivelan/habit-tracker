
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

// Validate and normalize completion dates
function getValidDates(dates) {
  if (!Array.isArray(dates)) return [];

  return [
    ...new Set(
      dates.filter(date => {
        if (typeof date !== "string") return false;

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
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

// Convert saved habits into tracking records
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

  const sortedDates = getValidDates(dates)
    .filter(date => getDayNumber(date) <= todayNumber);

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

  return habits.map(habit => ({
    ...habit,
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

  // Automatically update today's date
  const [today, setToday] = useState(getToday);

  useEffect(() => {
    const interval = setInterval(() => {
      const currentDate = getToday();

      setToday(previousDate =>
        previousDate === currentDate
          ? previousDate
          : currentDate
      );
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Form state
  const [habitName, setHabitName] = useState("");
  const [description, setDescription] = useState("");

  // Search, filter and sort
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");

  // Edit state
  const [editId, setEditId] = useState(null);

  // Reference for automatic form scrolling
  const formRef = useRef(null);

  // Persistence state
  const [loadedUserEmail, setLoadedUserEmail] = useState(null);

  // Loading state
  const [isLoading, setIsLoading] = useState(true);

  // Confirmation modal state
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

  // Add or update habit
  function handleSubmit(event) {
    event.preventDefault();

    if (!habitName.trim()) {
      showToast("Please enter a habit name!", "error");
      return;
    }

    if (editId !== null) {
      dispatch(
        editHabit({
          id: editId,
          name: habitName.trim(),
          description: description.trim()
        })
      );

      showToast("Habit updated successfully! ✨");
      setEditId(null);
    } else {
      dispatch(
        addHabit({
          id: Date.now(),
          name: habitName.trim(),
          description: description.trim(),
          completedDates: []
        })
      );

      showToast("New habit added successfully! 🎉");
    }

    setHabitName("");
    setDescription("");
  }

  // Edit habit and automatically scroll to form
  function handleEdit(habit) {
    setHabitName(habit.name);
    setDescription(habit.description);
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
    setHabitName("");
    setDescription("");
    setEditId(null);

    showToast("Editing cancelled.");
  }

  // Open confirmation modal
  function handleDelete(id) {
    const selectedHabit = habits.find(
      habit => habit.id === id
    );

    if (!selectedHabit) return;

    setHabitToDelete(selectedHabit);
    setShowDeleteModal(true);
  }

  // Confirm deletion and synchronize tracking
  function confirmDelete() {
    if (!habitToDelete) return;

    const remainingHabits = habits.filter(
      habit => habit.id !== habitToDelete.id
    );

    dispatch(deleteHabit(habitToDelete.id));

    dispatch(
      setTrackingRecords(
        createTrackingRecords(remainingHabits)
      )
    );

    showToast("Habit deleted successfully! 🗑️");

    setShowDeleteModal(false);
    setHabitToDelete(null);

    if (editId === habitToDelete.id) {
      setHabitName("");
      setDescription("");
      setEditId(null);
    }
  }

  // Cancel deletion
  function cancelDelete() {
    setShowDeleteModal(false);
    setHabitToDelete(null);
  }

  // Toggle completion and synchronize Redux slices
  function handleToggle(id) {
    const habit = habits.find(item => item.id === id);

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
        .filter(item => !previouslyUnlocked.has(item.id));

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

  // Calculate today's completion
  const completedHabits = habits.filter(habit =>
    getValidDates(habit.completedDates).includes(today)
  );

  const pendingHabits = habits.length - completedHabits.length;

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
      result.sort((a, b) => b.id - a.id);
    }

    return result;
  }, [habits, search, filter, sort, today]);

  if (isLoading) {
    return <LoadingSpinner message="Loading your habits..." />;
  }

  return (
    <main className="dashboard mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">

      {/* DASHBOARD HEADING */}
      <header className="space-y-2 text-center sm:text-left">
        <h2 className="text-2xl font-bold sm:text-3xl">
          Progress Dashboard 🎯
        </h2>

        <p className="text-sm sm:text-base">
          Welcome, {currentUser?.name || "User"}!
        </p>

        <p className="text-sm">
          📅 Today: {today}
        </p>
      </header>

      {/* DASHBOARD SUMMARY */}
      <section
        aria-label="Habit summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="stat-card flex flex-col items-center gap-2 rounded-xl p-5 text-center">
          <h3 className="text-sm font-medium">Total Habits</h3>
          <p className="text-3xl font-bold">{habits.length}</p>
        </div>

        <div className="stat-card flex flex-col items-center gap-2 rounded-xl p-5 text-center">
          <h3 className="text-sm font-medium">Completed</h3>
          <p className="text-3xl font-bold">{completedHabits.length}</p>
        </div>

        <div className="stat-card flex flex-col items-center gap-2 rounded-xl p-5 text-center">
          <h3 className="text-sm font-medium">Pending</h3>
          <p className="text-3xl font-bold">{pendingHabits}</p>
        </div>

        <div className="stat-card flex flex-col items-center gap-2 rounded-xl p-5 text-center">
          <h3 className="text-sm font-medium">Progress</h3>
          <p className="text-3xl font-bold">{progress}%</p>
        </div>
      </section>

      {/* TODAY'S PROGRESS */}
      <section className="progress-section space-y-4 rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold sm:text-xl">
            Today's Progress
          </h3>

          <span className="text-sm font-bold">
            {completedHabits.length}/{habits.length} completed
          </span>
        </div>

        <div
          className="progress-track h-4 w-full overflow-hidden rounded-full"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Today's habit completion"
        >
          <motion.div
            className="progress-fill h-full rounded-full"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>

        <p className="text-sm font-medium text-right">
          {progress}% completed
        </p>

        {progress === 100 && habits.length > 0 && (
          <motion.div
            className="completion-message space-y-2 rounded-xl p-5 text-center"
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

      {/* ADD / EDIT HABIT FORM */}
      <section
        ref={formRef}
        className="form-card space-y-5 rounded-xl p-5 sm:p-6"
      >
        <div>
          <h3 className="text-xl font-semibold">
            {editId !== null ? "Edit Habit ✏️" : "Add New Habit ✨"}
          </h3>

          <p className="mt-1 text-sm">
            {editId !== null
              ? "Update your habit details."
              : "Create a new habit and start building consistency."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input
              className="w-full min-w-0 rounded-lg px-4 py-3"
              type="text"
              placeholder="Habit name"
              value={habitName}
              onChange={event => setHabitName(event.target.value)}
              required
            />

            <input
              className="w-full min-w-0 rounded-lg px-4 py-3"
              type="text"
              placeholder="Description"
              value={description}
              onChange={event => setDescription(event.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              className="add-btn rounded-lg px-5 py-3 font-medium transition"
              type="submit"
            >
              {editId !== null ? "Update Habit" : "Add Habit"}
            </button>

            {editId !== null && (
              <button
                className="cancel-btn rounded-lg px-5 py-3 font-medium transition"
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
        className="habit-controls grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <input
          className="w-full min-w-0 rounded-lg px-4 py-3 lg:col-span-2"
          type="text"
          placeholder="🔍 Search habits..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        <select
          className="w-full min-w-0 rounded-lg px-4 py-3"
          value={filter}
          onChange={event => setFilter(event.target.value)}
        >
          <option value="all">All Habits</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
        </select>

        <select
          className="w-full min-w-0 rounded-lg px-4 py-3"
          value={sort}
          onChange={event => setSort(event.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="name">Name A-Z</option>
        </select>
      </section>

      {/* HABIT CARDS */}
      <section className="habits-section space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold sm:text-2xl">
            Your Habits
          </h2>

          <span className="text-sm font-semibold">
            {sortedHabits.length} habits
          </span>
        </div>

        {sortedHabits.length === 0 ? (
          <p className="no-habits rounded-xl p-6 text-center">
            No matching habits found.
          </p>
        ) : (
          <div className="habits-grid grid grid-cols-1 items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
            {sortedHabits.map(habit => {
              const completedDates = getValidDates(
                habit.completedDates
              );

              const completedToday = completedDates.includes(today);

              const longestStreak = calculateStreak(
                completedDates
              );

              const currentStreak = calculateCurrentStreak(
                completedDates,
                today
              );

              const unlockedHabitAchievements =
                ACHIEVEMENTS.filter(
                  achievement =>
                    longestStreak >= achievement.days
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
                    className="streak-info flex flex-col gap-2"
                    key={`${habit.id}-${currentStreak}-${longestStreak}`}
                    initial={{ opacity: 0.5, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                  >
                    <p>
                      ⚡ Current Streak: {currentStreak} days
                    </p>

                    <p>
                      🔥 Longest Streak: {longestStreak} days
                    </p>
                  </motion.div>

                  {/* HABIT CALENDAR */}
                  <div className="calendar-section space-y-3">
                    <h4 className="font-semibold">
                      📅 Habit History
                    </h4>

                    <HabitCalendar
                      completedDates={completedDates}
                    />
                  </div>

                  {/* ACHIEVEMENTS */}
                  <div className="achievements space-y-3">
                    <h4 className="font-semibold">
                      🏆 Achievements
                    </h4>

                    <AnimatePresence mode="popLayout">
                      {unlockedHabitAchievements.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {unlockedHabitAchievements.map(
                            (achievement, index) => (
                              <motion.span
                                className="achievement-badge inline-flex rounded-full px-3 py-1 text-sm"
                                key={achievement.id}
                                layout
                                initial={{
                                  opacity: 0,
                                  scale: 0.5,
                                  y: 15
                                }}
                                animate={{
                                  opacity: 1,
                                  scale: 1,
                                  y: 0
                                }}
                                exit={{
                                  opacity: 0,
                                  scale: 0.5
                                }}
                                transition={{
                                  duration: 0.4,
                                  delay: index * 0.1,
                                  type: "spring",
                                  stiffness: 200
                                }}
                                whileHover={{ scale: 1.1 }}
                              >
                                {achievement.title}
                              </motion.span>
                            )
                          )}
                        </div>
                      ) : (
                        <p className="text-sm">
                          Keep going! Your first badge is 3 days away.
                        </p>
                      )}
                    </AnimatePresence>
                  </div>
                </HabitCard>
              );
            })}
          </div>
        )}
      </section>

      {/* CONFIRMATION MODAL */}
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
