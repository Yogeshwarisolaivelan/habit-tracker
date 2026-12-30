
function getDateString(date) {
  return (
    date.getFullYear() +
    "-" +
    String(date.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(date.getDate()).padStart(2, "0")
  );
}

function getWeekDates(offset = 0) {
  const today = new Date();
  const day = today.getDay();

  const monday = new Date(today);
  monday.setHours(0, 0, 0, 0);

  monday.setDate(
    monday.getDate() -
    (day === 0 ? 6 : day - 1) +
    offset * 7
  );

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);

    return getDateString(date);
  });
}

function WeeklyComparison({ habits = [] }) {
  const safeHabits = Array.isArray(habits) ? habits : [];

  const todayString = getDateString(new Date());

  const thisWeek = getWeekDates(0);
  const lastWeek = getWeekDates(-1);

  const elapsedDays = thisWeek.filter(
    date => date <= todayString
  ).length;

  const currentDates = thisWeek.slice(0, elapsedDays);
  const previousDates = lastWeek.slice(0, elapsedDays);

  function countCompletions(dates) {
    return safeHabits.reduce((total, habit) => {
      const completedDates = new Set(
        Array.isArray(habit.completedDates)
          ? habit.completedDates
          : []
      );

      return (
        total +
        dates.filter(date => completedDates.has(date)).length
      );
    }, 0);
  }

  const currentTotal = countCompletions(currentDates);
  const previousTotal = countCompletions(previousDates);

  const difference = currentTotal - previousTotal;

  const message =
    difference > 0
      ? `🎉 You completed ${difference} more habits!`
      : difference < 0
        ? `You completed ${Math.abs(difference)} fewer habits. Keep going!`
        : "Your completion count is the same as last week!";

  return (
    <section className="flex min-w-0 flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-800">

      <div>
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl dark:text-white">
          📊 Weekly Comparison
        </h2>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Compare your progress with the previous week.
        </p>
      </div>

      <div className="rounded-xl bg-indigo-50 px-4 py-3 text-center dark:bg-indigo-950/50">
        <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
          Comparing the same {elapsedDays} elapsed{" "}
          {elapsedDays === 1 ? "day" : "days"}.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">

        <div className="flex min-w-0 flex-col items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-700/50">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Last Week
          </span>

          <h3 className="text-2xl font-bold text-slate-700 sm:text-3xl dark:text-slate-100">
            {previousTotal}
          </h3>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Completions
          </p>
        </div>

        <div className="flex min-w-0 flex-col items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-800 dark:bg-indigo-950/40">
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-300">
            This Week
          </span>

          <h3 className="text-2xl font-bold text-indigo-700 sm:text-3xl dark:text-indigo-300">
            {currentTotal}
          </h3>

          <p className="text-xs text-indigo-600 dark:text-indigo-400">
            Completions
          </p>
        </div>

      </div>

      <div
        className={`flex flex-col items-center gap-3 rounded-xl border p-4 text-center ${
          difference > 0
            ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30"
            : difference < 0
              ? "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30"
              : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-700/50"
        }`}
        aria-live="polite"
      >
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Weekly Difference
        </span>

        <h3
          className={`text-3xl font-bold sm:text-4xl ${
            difference > 0
              ? "text-emerald-600 dark:text-emerald-400"
              : difference < 0
                ? "text-amber-600 dark:text-amber-400"
                : "text-slate-700 dark:text-slate-200"
          }`}
        >
          {difference > 0 ? "+" : ""}
          {difference}
        </h3>

        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {message}
        </p>
      </div>

      {safeHabits.length === 0 && (
        <p className="rounded-xl bg-slate-50 p-3 text-center text-sm text-slate-500 dark:bg-slate-700/50 dark:text-slate-300">
          Add some habits to start comparing your weekly progress. 🌱
        </p>
      )}

    </section>
  );
}

export default WeeklyComparison;
