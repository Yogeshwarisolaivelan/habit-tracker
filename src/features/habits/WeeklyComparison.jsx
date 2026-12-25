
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
  const todayString = getDateString(new Date());

  const thisWeek = getWeekDates(0);
  const lastWeek = getWeekDates(-1);

  // Only compare elapsed days in both weeks.
  const elapsedDays = thisWeek.filter(
    date => date <= todayString
  ).length;

  const currentDates = thisWeek.slice(0, elapsedDays);
  const previousDates = lastWeek.slice(0, elapsedDays);

  function countCompletions(dates) {
    return habits.reduce((total, habit) => {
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
    <section className="comparison-card flex min-w-0 flex-col gap-5 rounded-xl p-4 sm:p-6">

      <h2 className="text-lg font-bold sm:text-xl">
        📊 Weekly Comparison
      </h2>

      <p className="text-center text-sm">
        Comparing the same {elapsedDays} elapsed days.
      </p>

      <div className="comparison-stats grid grid-cols-2 gap-4">
        <div className="flex flex-col items-center gap-2 rounded-lg p-4">
          <h3 className="text-2xl font-bold sm:text-3xl">
            {previousTotal}
          </h3>

          <p className="text-sm font-medium">Last Week</p>
        </div>

        <div className="flex flex-col items-center gap-2 rounded-lg p-4">
          <h3 className="text-2xl font-bold sm:text-3xl">
            {currentTotal}
          </h3>

          <p className="text-sm font-medium">This Week</p>
        </div>
      </div>

      <div className="comparison-result flex flex-col items-center gap-2 rounded-lg p-4 text-center">
        <h3 className="text-2xl font-bold sm:text-3xl">
          {difference > 0 ? "+" : ""}
          {difference}
        </h3>

        <p className="text-sm leading-relaxed sm:text-base">
          {message}
        </p>
      </div>

    </section>
  );
}

export default WeeklyComparison;
