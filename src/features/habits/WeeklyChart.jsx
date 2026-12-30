
function getDateString(date) {
  return (
    date.getFullYear() +
    "-" +
    String(date.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(date.getDate()).padStart(2, "0")
  );
}

function WeeklyChart({ habits = [] }) {
  const today = new Date();
  const todayString = getDateString(today);

  const monday = new Date(today);
  const day = monday.getDay();

  monday.setDate(
    monday.getDate() - (day === 0 ? 6 : day - 1)
  );

  const weekData = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);

    const dateString = getDateString(date);

    const count = dateString > todayString
      ? 0
      : habits.filter(habit =>
          (
            Array.isArray(habit.completedDates)
              ? habit.completedDates
              : []
          ).includes(dateString)
        ).length;

    weekData.push({
      day: date.toLocaleDateString("en-US", {
        weekday: "short"
      }),
      count,
      date: dateString,
      isToday: dateString === todayString,
      isFuture: dateString > todayString
    });
  }

  const maxCount = Math.max(
    1,
    ...weekData.map(item => item.count)
  );

  const totalCompletions = weekData.reduce(
    (total, item) => total + item.count,
    0
  );

  return (
    <section className="flex min-w-0 flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-800">

      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl dark:text-white">
          📈 Weekly Progress
        </h2>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          Your completed habits this week
        </p>
      </div>

      <div className="rounded-xl bg-indigo-50 p-4 dark:bg-indigo-950/50">
        <p className="text-sm text-indigo-700 dark:text-indigo-300">
          Total completions this week
        </p>

        <p className="mt-1 text-2xl font-bold text-indigo-700 dark:text-indigo-300">
          {totalCompletions}
        </p>
      </div>

      <div className="flex min-w-0 items-end justify-around gap-2 sm:gap-4">
        {weekData.map(item => {
          const barHeight = item.count > 0
            ? Math.max(
                6,
                (item.count / maxCount) * 100
              )
            : 0;

          return (
            <div
              className="flex min-w-0 flex-1 flex-col items-center gap-2"
              key={item.date}
            >
              <span className="text-xs font-semibold text-slate-700 sm:text-sm dark:text-slate-200">
                {item.count}
              </span>

              <div
                className={`flex h-36 w-full max-w-12 items-end overflow-hidden rounded-lg bg-slate-100 sm:h-44 dark:bg-slate-700 ${
                  item.isToday
                    ? "ring-2 ring-indigo-400 ring-offset-2 dark:ring-offset-slate-800"
                    : ""
                }`}
                role="img"
                aria-label={`${item.day}: ${item.count} habits completed`}
              >
                <div
                  className={`w-full rounded-lg transition-all duration-500 ${
                    item.isToday
                      ? "bg-gradient-to-t from-indigo-700 to-indigo-400"
                      : "bg-gradient-to-t from-violet-700 to-violet-400"
                  }`}
                  style={{
                    height: `${barHeight}%`
                  }}
                />
              </div>

              <span
                className={`text-xs font-medium sm:text-sm ${
                  item.isToday
                    ? "font-bold text-indigo-600 dark:text-indigo-400"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {item.day}
              </span>

              {item.isToday && (
                <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                  Today
                </span>
              )}

              {item.isFuture && (
                <span className="text-[10px] text-slate-400 dark:text-slate-500">
                  Upcoming
                </span>
              )}
            </div>
          );
        })}
      </div>

      {habits.length === 0 && (
        <p className="rounded-xl bg-slate-50 p-3 text-center text-sm text-slate-500 dark:bg-slate-700/50 dark:text-slate-300">
          Add habits to start tracking your weekly progress. 🌱
        </p>
      )}

    </section>
  );
}

export default WeeklyChart;
