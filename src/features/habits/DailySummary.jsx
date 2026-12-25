
import { motion } from "framer-motion";

function getToday() {
  const today = new Date();

  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");
}

function DailySummary({ habits = [] }) {
  const dateString = getToday();

  const completed = habits.filter(habit => {
    const dates = Array.isArray(habit.completedDates)
      ? habit.completedDates
      : [];

    return dates.includes(dateString);
  }).length;

  const total = habits.length;

  const percentage = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  const message =
    total === 0
      ? "Add your first habit to get started!"
      : percentage === 100
        ? "Amazing! All habits completed! 🎉"
        : percentage >= 50
          ? "Great progress! Keep going! 🌟"
          : "Every small step counts! 🌱";

  return (
    <motion.section
      className="daily-summary flex min-w-0 flex-col gap-5 rounded-xl p-4 sm:p-6"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h2 className="text-lg font-bold sm:text-xl">
        ☀️ Today's Summary
      </h2>

      <div className="daily-summary-stats grid grid-cols-2 gap-4">
        <div className="flex flex-col items-center gap-2 rounded-lg p-3 sm:p-4">
          <h3 className="text-2xl font-bold sm:text-3xl">
            {completed}/{total}
          </h3>

          <p className="text-center text-xs font-medium sm:text-sm">
            Habits Completed
          </p>
        </div>

        <div className="flex flex-col items-center gap-2 rounded-lg p-3 sm:p-4">
          <motion.h3
            key={percentage}
            className="text-2xl font-bold sm:text-3xl"
            initial={{ scale: 0.7 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            {percentage}%
          </motion.h3>

          <p className="text-center text-xs font-medium sm:text-sm">
            Daily Progress
          </p>
        </div>
      </div>

      <div
        className="daily-summary-bar h-3 w-full overflow-hidden rounded-full"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Today's habit completion progress"
      >
        <motion.div
          className="daily-summary-fill h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{
            duration: 0.9,
            ease: "easeInOut"
          }}
        />
      </div>

      <motion.p
        className="daily-summary-message text-center text-sm font-medium leading-relaxed sm:text-base"
        key={message}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {message}
      </motion.p>
    </motion.section>
  );
}

export default DailySummary;
