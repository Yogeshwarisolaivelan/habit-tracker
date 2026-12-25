import { useState, useMemo, useEffect } from "react";

import { useSelector, useDispatch } from "react-redux";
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
  loadUserHabits,
  saveUserHabits
} from "../app/localStorage";

import HabitCard from "../components/HabitCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ConfirmModal from "../components/ConfirmModal";
import HabitCalendar from "../features/habits/HabitCalendar";

// Today's date
function getToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Calculate longest streak
function calculateStreak(dates) {
  if (!dates || dates.length === 0) return 0;

  const sortedDates = [...new Set(dates)]
    .sort()
    .map(date => new Date(`${date}T00:00:00`));

  let longest = 1;
  let current = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const difference =
      (sortedDates[i] - sortedDates[i - 1]) /
      (1000 * 60 * 60 * 24);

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
function calculateCurrentStreak(dates) {
  if (!dates || dates.length === 0) return 0;

  const completed = new Set(dates);
  const today = new Date(`${getToday()}T00:00:00`);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  let checkDate = completed.has(getToday())
    ? today
    : yesterday;

  let streak = 0;

  while (true) {
    const year = checkDate.getFullYear();
    const month = String(checkDate.getMonth() + 1).padStart(2, "0");
    const day = String(checkDate.getDate()).padStart(2, "0");

    const dateString = `${year}-${month}-${day}`;

    if (!completed.has(dateString)) break;

    streak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }

  return streak;
}

function DashboardPage() {
  const dispatch = useDispatch();

  const habits = useSelector(state => state.habits.habits);

  const { currentUser } = useUser();

  const { showToast } = useToast();

  const today = getToday();

  // Form state
  const [habitName, setHabitName] = useState("");
  const [description, setDescription] = useState("");

  // Search, filter and sort state
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");

  // Edit state
  const [editId, setEditId] = useState(null);

  // Persistence state
  const [loadedUserEmail, setLoadedUserEmail] = useState(null);

  // Loading state
  const [isLoading, setIsLoading] = useState(true);

  // Confirmation modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [habitToDelete, setHabitToDelete] = useState(null);

  // Achievements
  const achievements = [
    { days: 3, title: "🥉 3 Day Starter" },
    { days: 7, title: "🥈 7 Day Warrior" },
    { days: 14, title: "🥇 14 Day Champion" },
    { days: 30, title: "🏆 30 Day Master" }
  ];

  // Load habits for the logged-in user
  useEffect(() => {
    const email = currentUser?.email;

    setIsLoading(true);
    setLoadedUserEmail(null);

    if (email) {
      const savedHabits = loadUserHabits(email);

      dispatch(setHabits(savedHabits));
      setLoadedUserEmail(email);
    } else {
      dispatch(setHabits([]));
    }

    setIsLoading(false);
  }, [currentUser?.email, dispatch]);

  // Save habits whenever they change
  useEffect(() => {
    const email = currentUser?.email;

    if (email && loadedUserEmail === email) {
      saveUserHabits(email, habits);
    }
  }, [habits, currentUser?.email, loadedUserEmail]);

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

  // Edit habit
  function handleEdit(habit) {
    setHabitName(habit.name);
    setDescription(habit.description);
    setEditId(habit.id);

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

  // Confirm deletion
  function confirmDelete() {
    if (!habitToDelete) return;

    dispatch(deleteHabit(habitToDelete.id));

    showToast("Habit deleted successfully! 🗑️");

    setShowDeleteModal(false);
    setHabitToDelete(null);
  }

  // Cancel deletion
  function cancelDelete() {
    setShowDeleteModal(false);
    setHabitToDelete(null);
  }

  // Toggle completion
  function handleToggle(id) {
    const habit = habits.find(item => item.id === id);

    const alreadyCompleted =
      (habit?.completedDates || []).includes(today);

    dispatch(toggleHabit({ id, date: today }));

    showToast(
      alreadyCompleted
        ? "Habit marked as pending!"
        : "Great job! Habit completed! 🎉"
    );
  }

  // Calculate completion
  const completedHabits = habits.filter(habit =>
    (habit.completedDates || []).includes(today)
  );

  const pendingHabits = habits.length - completedHabits.length;

  const progress = habits.length
    ? Math.round((completedHabits.length / habits.length) * 100)
    : 0;

  // Search, filter and sort
  const sortedHabits = useMemo(() => {
    let result = habits.filter(habit =>
      habit.name.toLowerCase().includes(search.toLowerCase())
    );

    if (filter === "completed") {
      result = result.filter(habit =>
        (habit.completedDates || []).includes(today)
      );
    }

    if (filter === "pending") {
      result = result.filter(habit =>
        !(habit.completedDates || []).includes(today)
      );
    }

    if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sort === "newest") {
      result.sort((a, b) => b.id - a.id);
    }

    return result;
  }, [habits, search, filter, sort, today]);

  // Display loading spinner
  if (isLoading) {
    return <LoadingSpinner message="Loading your habits..." />;
  }

  return (
    <div className="dashboard">

      <h2>Progress Dashboard 🎯</h2>

      <p>Welcome, {currentUser?.name || "User"}!</p>

      <p>📅 Today: {today}</p>

      {/* Dashboard Summary */}
      <div className="stats-grid">

        <div className="stat-card">
          <h3>Total Habits</h3>
          <p>{habits.length}</p>
        </div>

        <div className="stat-card">
          <h3>Completed</h3>
          <p>{completedHabits.length}</p>
        </div>

        <div className="stat-card">
          <h3>Pending</h3>
          <p>{pendingHabits}</p>
        </div>

        <div className="stat-card">
          <h3>Progress</h3>
          <p>{progress}%</p>
        </div>

      </div>

      {/* Today's Progress */}
      <div className="progress-section">

        <h3>Today's Progress</h3>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p>{progress}% completed</p>

        {progress === 100 && habits.length > 0 && (
          <div className="completion-message">
            <h2>🎉 Amazing Work!</h2>
            <p>All habits completed today!</p>
          </div>
        )}

      </div>

      {/* Add / Edit Habit Form */}
      <div className="form-card">

        <h3>
          {editId !== null ? "Edit Habit" : "Add New Habit"}
        </h3>

        <form onSubmit={handleSubmit}>

          <input
            type="text"
            placeholder="Habit name"
            value={habitName}
            onChange={event => setHabitName(event.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={event => setDescription(event.target.value)}
          />

          <button className="add-btn" type="submit">
            {editId !== null ? "Update Habit" : "Add Habit"}
          </button>

          {editId !== null && (
            <button
              className="cancel-btn"
              type="button"
              onClick={handleCancelEdit}
            >
              Cancel
            </button>
          )}

        </form>

      </div>

      {/* Search, Filter and Sort */}
      <div className="habit-controls">

        <input
          type="text"
          placeholder="Search habits..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        <select
          value={filter}
          onChange={event => setFilter(event.target.value)}
        >
          <option value="all">All Habits</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
        </select>

        <select
          value={sort}
          onChange={event => setSort(event.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="name">Name A-Z</option>
        </select>

      </div>

      {/* Habit Cards */}
      <div className="habits-section">

        <h2>Your Habits ({sortedHabits.length})</h2>

        {sortedHabits.length === 0 ? (
          <p className="no-habits">
            No matching habits found.
          </p>
        ) : (
          <div className="habits-grid">

            {sortedHabits.map(habit => {

              const completedDates = habit.completedDates || [];

              const completedToday = completedDates.includes(today);

              const longestStreak = calculateStreak(completedDates);

              const currentStreak = calculateCurrentStreak(completedDates);

              const unlockedAchievements = achievements.filter(
                achievement => longestStreak >= achievement.days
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

                  {/* Streak Information */}
                  <div className="streak-info">
                    <p>⚡ Current Streak: {currentStreak} days</p>
                    <p>🔥 Longest Streak: {longestStreak} days</p>
                  </div>

                  {/* Habit Calendar */}
                  <div className="calendar-section">
                    <h4>📅 Habit History</h4>

                    <HabitCalendar
                      completedDates={completedDates}
                    />
                  </div>

                  {/* Achievements */}
                  <div className="achievements">
                    <h4>🏆 Achievements</h4>

                    {unlockedAchievements.length > 0 ? (
                      unlockedAchievements.map(achievement => (
                        <span
                          className="achievement-badge"
                          key={achievement.days}
                        >
                          {achievement.title}
                        </span>
                      ))
                    ) : (
                      <p>Keep going! Your first badge is 3 days away.</p>
                    )}

                  </div>

                </HabitCard>
              );
            })}

          </div>
        )}

      </div>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        habitName={habitToDelete?.name}
        onCancel={cancelDelete}
        onConfirm={confirmDelete}
      />

    </div>
  );
}

export default DashboardPage;