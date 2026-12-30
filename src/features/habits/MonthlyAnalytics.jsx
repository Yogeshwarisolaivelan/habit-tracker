
function isValidDate(dateString) {
  if (
    typeof dateString !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateString)
  ) {
    return false;
  }

  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function MonthlyAnalytics({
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

  const isCurrentMonth =
    selectedYear === today.getFullYear() &&
    selectedMonth === today.getMonth();

  const isFutureMonth =
    new Date(selectedYear, selectedMonth, 1) >
    new Date(today.getFullYear(), today.getMonth(), 1);

  const daysInMonth = new Date(
    selectedYear,
    selectedMonth + 1,
    0
  ).getDate();

  const daysPassed = isFutureMonth
    ? 0
    : isCurrentMonth
      ? today.getDate()
      : daysInMonth;

  const monthName = new Date(
    selectedYear,
    selectedMonth
  ).toLocaleString("default", { month: "long" });

  const habitStats = habits.map(habit => {
    const completedDates = [
      ...new Set(
        (
          Array.isArray(habit.completedDates)
            ? habit.completedDates
            : []
        ).filter(isValidDate)
      )
    ];

    const completedCount = completedDates.filter(date => {
      const [year, month, day] = date.split("-").map(Number);

      return (
        year === selectedYear &&
        month === selectedMonth + 1 &&
        day <= daysPassed &&
        date <= todayString
      );
    }).length;

    const progress =
      daysPassed > 0
        ? Math.round((completedCount / daysPassed) * 100)
        : 0;

    return {
      name: habit.name,
      completedCount,
      progress
    };
  });

  const totalCompleted = habitStats.reduce(
    (total, habit) => total + habit.completedCount,
    0
  );

  const totalPossible = habits.length * daysPassed;

  const percentage =
    totalPossible > 0
      ? Math.min(
          100,
          Math.round((totalCompleted / totalPossible) * 100)
        )
      : 0;

  const activeHabits = habitStats.filter(
    habit => habit.completedCount > 0
  ).length;

  const message = isFutureMonth
    ? "Your next month's progress starts soon! 🌱"
    : percentage === 100 && totalPossible > 0
      ? "Amazing! You completed all your planned habits! 🎉"
      : percentage >= 50
        ? "Great progress! Keep going! 🌟"
        : "Keep building your consistency! 🌱";

  const statCards = [
    {
      title: "Completed",
      value: totalCompleted,
      icon: "✅",
      color: "text-emerald-600 dark:text-emerald-400"
    },
    {
      title: "Progress",
      value: `${percentage}%`,
      icon: "📈",
      color: "text-indigo-600 dark:text-indigo-400"
    },
    {
      title: "Active Habits",
      value: activeHabits,
      icon: "🎯",
      color: "text-violet-600 dark:text-violet-400"
    }
  ];

  return (
    <section className="flex min-w-0 flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-800">

      <div className="space-y-2">
        <h2 className="text-xl font-bold text-slate-800 sm:text-2xl dark:text-white">
          📊 Monthly Analytics
        </h2>

        <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
          {monthName} {selectedYear}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {statCards.map(card => (
          <div
            key={card.title}
            className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:shadow-sm dark:border-slate-600 dark:bg-slate-700/60"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-300">
                {card.title}
              </p>

              <span className="text-xl">
                {card.icon}
              </span>
            </div>

            <h3 className={`text-2xl font-bold ${card.color}`}>
              {card.value}
            </h3>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100">
            Overall Monthly Progress
          </h3>

          <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
            {percentage}%
          </span>
        </div>

        <div
          className="h-4 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall monthly progress"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-600 transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p className="rounded-xl bg-indigo-50 p-4 text-sm leading-relaxed text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200">
          {message}
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white">
          Individual Habit Progress
        </h3>

        {habitStats.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center dark:border-slate-600 dark:bg-slate-700/40">
            <p className="text-sm text-slate-500 dark:text-slate-300">
              No habits available yet.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {habitStats.map((habit, index) => (
              <div
                className="flex min-w-0 flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-600 dark:bg-slate-700/40"
                key={`${habit.name}-${index}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="break-words text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {habit.name}
                  </strong>

                  <span className="text-xs font-medium text-slate-500 dark:text-slate-300">
                    {habit.completedCount} / {daysPassed} days
                  </span>
                </div>

                <div
                  className="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600"
                  role="progressbar"
                  aria-valuenow={habit.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${habit.name} monthly progress`}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-600 transition-all duration-500"
                    style={{
                      width: `${habit.progress}%`
                    }}
                  />
                </div>

                <div className="flex justify-end">
                  <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                    {habit.progress}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </section>
  );
}

export default MonthlyAnalytics;
