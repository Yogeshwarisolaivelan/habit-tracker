
const USER_HABITS_KEY = "habitDataByUser";
const USER_ACHIEVEMENTS_KEY = "achievementsByUser";

// Safely read LocalStorage
function readStorage(key, fallback = {}) {
  try {
    const savedData = localStorage.getItem(key);

    if (!savedData) return fallback;

    const parsedData = JSON.parse(savedData);

    return parsedData &&
      typeof parsedData === "object" &&
      !Array.isArray(parsedData)
      ? parsedData
      : fallback;

  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return fallback;
  }
}

// Safely write LocalStorage
function writeStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error(`Error saving ${key}:`, error);
    return false;
  }
}

// Load habits for a user
export function loadUserHabits(email) {
  if (!email) return [];

  const allHabits = readStorage(USER_HABITS_KEY);

  return Array.isArray(allHabits[email])
    ? allHabits[email]
    : [];
}

// Save habits for a user
export function saveUserHabits(email, habits) {
  if (!email || !Array.isArray(habits)) return false;

  const allHabits = readStorage(USER_HABITS_KEY);

  allHabits[email] = habits;

  return writeStorage(USER_HABITS_KEY, allHabits);
}

// Remove habits for a user
export function removeUserHabits(email) {
  if (!email) return false;

  const allHabits = readStorage(USER_HABITS_KEY);

  delete allHabits[email];

  return writeStorage(USER_HABITS_KEY, allHabits);
}

// Load achievements for a user
export function loadUserAchievements(email) {
  if (!email) return [];

  const allAchievements = readStorage(
    USER_ACHIEVEMENTS_KEY
  );

  return Array.isArray(allAchievements[email])
    ? allAchievements[email]
    : [];
}

// Save achievements for a user
export function saveUserAchievements(email, achievements) {
  if (!email || !Array.isArray(achievements)) return false;

  const allAchievements = readStorage(
    USER_ACHIEVEMENTS_KEY
  );

  allAchievements[email] = achievements;

  return writeStorage(
    USER_ACHIEVEMENTS_KEY,
    allAchievements
  );
}

// Remove achievements for a user
export function removeUserAchievements(email) {
  if (!email) return false;

  const allAchievements = readStorage(
    USER_ACHIEVEMENTS_KEY
  );

  delete allAchievements[email];

  return writeStorage(
    USER_ACHIEVEMENTS_KEY,
    allAchievements
  );
}
