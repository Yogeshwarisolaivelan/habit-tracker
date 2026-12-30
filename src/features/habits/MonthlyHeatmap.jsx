
function MonthlyHeatmap({
  habits = [],
  selectedMonth = new Date().getMonth(),
  selectedYear = new Date().getFullYear()
}) {
  const today = new Date();

  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  const daysInMonth = new Date(
    selectedYear,
    selectedMonth + 1,
    0
  ).getDate();

  const firstDay = (
    new Date(selectedYear, selectedMonth, 1).getDay() + 6
  ) % 7;

  const weekdays = [
    "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"
  ];

  const days = Array.from(
    { length: daysInMonth },
    (_, index) => index + 1
  );

  const monthName = new Date(
    selectedYear,
    selectedMonth
  ).toLocaleString("default", { month: "long" });

  function getDateString(day) {
    return (
      `${selectedYear}-` +
      `${String(selectedMonth + 1).padStart(2, "0")}-` +
      `${String(day).padStart(2, "0")}`
    );
  }

  function getCompletionCount(day) {
    const date = getDateString(day);

    if (date > todayString) return 0;

    return habits.filter(habit =>
      new Set(
        Array.isArray(habit.completedDates)
          ? habit.completedDates
          : []
      ).has(date)
    ).length;
  }

  function getColor(count) {
    const percentage = count / Math.max(habits.length, 1);

    if (count === 0) return "#eeeaf5";
    if (percentage <= 0.25) return "#ddd6fe";
    if (percentage <= 0.5) return "#a78bfa";
    if (percentage <= 0.75) return "#8b5cf6";

    return "#5b21b6";
  }

  function getTextColor(count) {
    const percentage = count / Math.max(habits.length, 1);

    return count > 0 && percentage > 0.5
      ? "#ffffff"
      : "#25213a";
  }

  const legendColors = [
    "#eeeaf5",
    "#ddd6fe",
    "#a78bfa",
    "#8b5cf6",
    "#5b21b6"
  ];

  return (
    <section className="flex min-w-0 flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-800">

      <div className="space-y-2">
        <h2 className="text-xl font-bold text-slate-800 sm:text-2xl dark:text-white">
          🗓️ Monthly Habit Heatmap
        </h2>

        <h3 className="text-base font-semibold text-indigo-600 dark:text-indigo-400">
          {monthName} {selectedYear}
        </h3>
      </div>

      <div
        className="grid w-full grid-cols-7 gap-1.5 sm:gap-3"
        role="grid"
        aria-label={`${monthName} ${selectedYear} habit completion calendar`}
      >
        {weekdays.map(day => (
          <div
            className="flex items-center justify-center py-2 text-xs font-bold text-slate-500 sm:text-sm dark:text-slate-300"
            key={day}
            role="columnheader"
          >
            {day}
          </div>
        ))}

        {Array.from({ length: firstDay }, (_, index) => (
          <div
            className="aspect-square"
            key={`empty-${index}`}
            aria-hidden="true"
          />
        ))}

        {days.map(day => {
          const count = getCompletionCount(day);
          const dateString = getDateString(day);
          const isFuture = dateString > todayString;

          return (
            <div
              className="flex aspect-square min-w-0 items-center justify-center rounded-lg text-xs font-bold shadow-sm transition-transform duration-200 hover:scale-105 sm:text-sm"
              key={day}
              title={
                isFuture
                  ? `${day}: Future date`
                  : `${day}: ${count} habits completed`
              }
              aria-label={
                isFuture
                  ? `${day}: Future date`
                  : `${day}: ${count} habits completed`
              }
              style={{
                backgroundColor: getColor(count),
                color: getTextColor(count),
                opacity: isFuture ? 0.45 : 1
              }}
              role="gridcell"
            >
              {day}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 text-xs font-medium text-slate-600 sm:gap-3 dark:text-slate-300">
        <span>Less</span>

        {legendColors.map(color => (
          <span
            key={color}
            className="inline-block h-3 w-3 rounded-sm ring-1 ring-black/10 dark:ring-white/20"
            style={{ backgroundColor: color }}
            aria-label={`Completion level ${color}`}
          />
        ))}

        <span>More</span>
      </div>

      <p className="rounded-xl bg-indigo-50 p-3 text-sm leading-relaxed text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200">
        Every square represents one day of your progress. 🌱
      </p>

    </section>
  );
}

export default MonthlyHeatmap;
