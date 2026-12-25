const USER_HABITS_KEY = "habitDataByUser";

// Safely read data from LocalStorage
function readStorage(key, fallback) {
  try {
    const savedData = localStorage.getItem(key);

    return savedData ? JSON.parse(savedData) : fallback;

  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return fallback;
  }
}

// Load habits for a particular user
export function loadUserHabits(email) {
  if (!email) return [];

  const allHabits = readStorage(USER_HABITS_KEY, {});

  if (
    !allHabits ||
    typeof allHabits !== "object" ||
    Array.isArray(allHabits)
  ) {
    return [];
  }

  const userHabits = allHabits[email];

  if (!Array.isArray(userHabits)) {
    return [];
  }

  // Ensure every habit has a valid completedDates array
  return userHabits.map(habit => ({
    ...habit,
    completedDates: Array.isArray(habit.completedDates)
      ? habit.completedDates
      : []
  }));
}

// Save habits for a particular user
export function saveUserHabits(email, habits) {
  if (!email || !Array.isArray(habits)) return;

  try {
    const allHabits = readStorage(USER_HABITS_KEY, {});

    const safeStorage =
      allHabits &&
      typeof allHabits === "object" &&
      !Array.isArray(allHabits)
        ? allHabits
        : {};

    safeStorage[email] = habits;

    localStorage.setItem(
      USER_HABITS_KEY,
      JSON.stringify(safeStorage)
    );

  } catch (error) {
    console.error("Error saving user habits:", error);
  }
}

// Remove habits belonging to a particular user
export function removeUserHabits(email) {
  if (!email) return;

  try {
    const allHabits = readStorage(USER_HABITS_KEY, {});

    if (allHabits[email]) {
      delete allHabits[email];

      localStorage.setItem(
        USER_HABITS_KEY,
        JSON.stringify(allHabits)
      );
    }

  } catch (error) {
    console.error("Error removing user habits:", error);
  }
}