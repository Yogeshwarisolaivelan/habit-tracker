
const USER_HABITS_KEY = "habitDataByUser";
const USER_ACHIEVEMENTS_KEY = "achievementsByUser";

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

  if (!allHabits || typeof allHabits !== "object" || Array.isArray(allHabits)) {
    return [];
  }

  return Array.isArray(allHabits[email]) ? allHabits[email] : [];
}

// Save habits for a particular user
export function saveUserHabits(email, habits) {
  if (!email || !Array.isArray(habits)) return;

  try {
    const allHabits = readStorage(USER_HABITS_KEY, {});
    const safeStorage =
      allHabits && typeof allHabits === "object" && !Array.isArray(allHabits)
        ? allHabits
        : {};

    safeStorage[email] = habits;
    localStorage.setItem(USER_HABITS_KEY, JSON.stringify(safeStorage));
  } catch (error) {
    console.error("Error saving habits:", error);
  }
}

// Remove habits for a particular user
export function removeUserHabits(email) {
  if (!email) return;

  const allHabits = readStorage(USER_HABITS_KEY, {});

  if (allHabits && typeof allHabits === "object" && !Array.isArray(allHabits)) {
    delete allHabits[email];
    localStorage.setItem(USER_HABITS_KEY, JSON.stringify(allHabits));
  }
}

// Load achievements for a particular user
export function loadUserAchievements(email) {
  if (!email) return [];

  const allAchievements = readStorage(USER_ACHIEVEMENTS_KEY, {});

  if (
    !allAchievements ||
    typeof allAchievements !== "object" ||
    Array.isArray(allAchievements)
  ) {
    return [];
  }

  return Array.isArray(allAchievements[email])
    ? allAchievements[email]
    : [];
}

// Save achievements for a particular user
export function saveUserAchievements(email, achievements) {
  if (!email || !Array.isArray(achievements)) return;

  try {
    const allAchievements = readStorage(USER_ACHIEVEMENTS_KEY, {});
    const safeStorage =
      allAchievements &&
      typeof allAchievements === "object" &&
      !Array.isArray(allAchievements)
        ? allAchievements
        : {};

    safeStorage[email] = achievements;

    localStorage.setItem(
      USER_ACHIEVEMENTS_KEY,
      JSON.stringify(safeStorage)
    );
  } catch (error) {
    console.error("Error saving achievements:", error);
  }
}
