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
  const safeHabits = Array.isArray(habits) ? habits : [];

  const dateString = getToday();

  const completed = safeHabits.filter(habit => {
    const dates = Array.isArray(habit.completedDates)
      ? habit.completedDates
      : [];

    return dates.includes(dateString);
  }).length;

  const total = safeHabits.length;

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
      className="daily-summary flex min-w-0 flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-800"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >

      {/* HEADER */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl dark:text-white">
          ☀️ Today's Summary
        </h2>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Your daily habit completion overview
        </p>
      </div>

      {/* SUMMARY STATS */}
      <div className="daily-summary-stats grid grid-cols-2 gap-3 sm:gap-4">

        {/* COMPLETED HABITS */}
        <div className="flex min-w-0 flex-col items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4 dark:border-slate-700 dark:bg-slate-700/50">
          <h3 className="text-2xl font-bold text-slate-800 sm:text-3xl dark:text-white">
            {completed}/{total}
          </h3>

          <p className="text-center text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-300">
            Habits Completed
          </p>
        </div>

        {/* DAILY PROGRESS */}
        <div className="flex min-w-0 flex-col items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 p-3 sm:p-4 dark:border-indigo-800 dark:bg-indigo-950/40">
          <motion.h3
            key={percentage}
            className="text-2xl font-bold text-indigo-700 sm:text-3xl dark:text-indigo-300"
            initial={{ scale: 0.7 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            {percentage}%
          </motion.h3>

          <p className="text-center text-xs font-medium text-indigo-600 sm:text-sm dark:text-indigo-300">
            Daily Progress
          </p>
        </div>

      </div>

      {/* PROGRESS BAR */}
      <div className="flex flex-col gap-2">

        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Completion Progress
          </span>

          <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
            {percentage}%
          </span>
        </div>

        <div
          className="daily-summary-bar h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Today's habit completion progress"
        >
          <motion.div
            className="daily-summary-fill h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{
              duration: 0.9,
              ease: "easeInOut"
            }}
          />
        </div>

      </div>

      {/* DAILY MESSAGE */}
      <motion.p
        className={`daily-summary-message rounded-xl p-4 text-center text-sm font-medium leading-relaxed sm:text-base ${
          percentage === 100 && total > 0
            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
            : "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300"
        }`}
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