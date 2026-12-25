
function isValidDate(dateString) {
  if (typeof dateString !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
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
        (Array.isArray(habit.completedDates)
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

    const progress = daysPassed > 0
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

  const percentage = totalPossible > 0
    ? Math.min(
        100,
        Math.round((totalCompleted / totalPossible) * 100)
      )
    : 0;

  const activeHabits = habitStats.filter(
    habit => habit.completedCount > 0
  ).length;

  return (
    <div className="analytics-card flex min-w-0 flex-col gap-5 rounded-xl border border-[#e4def5] bg-white p-4 shadow-sm sm:p-6">

      <div className="space-y-2">
        <h2 className="text-xl font-bold text-[#40356f] sm:text-2xl">
          📊 Monthly Analytics
        </h2>

        <p className="text-sm text-[#81769f]">
          {monthName} {selectedYear}
        </p>
      </div>

      <div className="analytics-stats grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-2 rounded-lg border border-[#e9e3f8] bg-[#f7f5fd] p-4">
          <h3 className="text-2xl font-bold text-[#55458f]">
            {totalCompleted}
          </h3>
          <p className="text-sm text-[#81769f]">Completed</p>
        </div>

        <div className="flex flex-col gap-2 rounded-lg border border-[#e9e3f8] bg-[#f7f5fd] p-4">
          <h3 className="text-2xl font-bold text-[#55458f]">
            {percentage}%
          </h3>
          <p className="text-sm text-[#81769f]">Progress</p>
        </div>

        <div className="flex flex-col gap-2 rounded-lg border border-[#e9e3f8] bg-[#f7f5fd] p-4">
          <h3 className="text-2xl font-bold text-[#55458f]">
            {activeHabits}
          </h3>
          <p className="text-sm text-[#81769f]">Active Habits</p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div
          className="h-4 w-full overflow-hidden rounded-full bg-[#e9e3f8]"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall monthly progress"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#b9aaf2] to-[#6956bd] transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p className="text-sm leading-relaxed text-[#71658f]">
          {isFutureMonth
            ? "Your next month's progress starts soon! 🌱"
            : percentage === 100 && totalPossible > 0
              ? "Amazing! You completed all your planned habits! 🎉"
              : percentage >= 50
                ? "Great progress! Keep going! 🌟"
                : "Keep building your consistency! 🌱"}
        </p>
      </div>

      <div className="monthly-habit-progress flex flex-col gap-5">
        <h3 className="text-lg font-semibold text-[#40356f]">
          Individual Habit Progress
        </h3>

        {habitStats.length === 0 ? (
          <p className="text-sm text-[#81769f]">
            No habits available yet.
          </p>
        ) : (
          <div className="flex flex-col gap-5">
            {habitStats.map((habit, index) => (
              <div
                className="monthly-habit-item flex min-w-0 flex-col gap-3 rounded-lg border border-[#eee9f8] bg-[#fcfbff] p-4"
                key={`${habit.name}-${index}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="break-words text-[#40356f]">
                    {habit.name}
                  </strong>

                  <span className="text-sm text-[#81769f]">
                    {habit.completedCount} / {daysPassed} days
                  </span>
                </div>

                <div
                  className="h-3 w-full overflow-hidden rounded-full bg-[#e9e3f8]"
                  role="progressbar"
                  aria-valuenow={habit.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${habit.name} monthly progress`}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#b9aaf2] to-[#7563ca] transition-all duration-500"
                    style={{ width: `${habit.progress}%` }}
                  />
                </div>

                <p className="text-sm font-semibold text-[#6956bd]">
                  {habit.progress}%
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MonthlyAnalytics;
