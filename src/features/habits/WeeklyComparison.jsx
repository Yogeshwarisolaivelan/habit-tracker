
function getDateString(date) {
  return (
    date.getFullYear() + "-" +
    String(date.getMonth() + 1).padStart(2, "0") + "-" +
    String(date.getDate()).padStart(2, "0")
  );
}

function getWeekDates(offset = 0) {
  const today = new Date();
  const day = today.getDay();

  const monday = new Date(today);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(
    monday.getDate() - (day === 0 ? 6 : day - 1) + offset * 7
  );

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return getDateString(date);
  });
}

function WeeklyComparison({ habits = [] }) {
  const thisWeek = getWeekDates(0);
  const lastWeek = getWeekDates(-1);

  function countCompletions(dates) {
    return habits.reduce((total, habit) => {
      const completedDates = habit.completedDates || [];

      return total + dates.filter(date =>
        completedDates.includes(date)
      ).length;
    }, 0);
  }

  const currentTotal = countCompletions(thisWeek);
  const previousTotal = countCompletions(lastWeek);

  const difference = currentTotal - previousTotal;

  const message =
    difference > 0
      ? `🎉 You completed ${difference} more habits!`
      : difference < 0
      ? `You completed ${Math.abs(difference)} fewer habits. Keep going!`
      : "Your completion count is the same as last week!";

  return (
    <section className="comparison-card">
      <h2>📊 Weekly Comparison</h2>

      <div className="comparison-stats">
        <div>
          <h3>{previousTotal}</h3>
          <p>Last Week</p>
        </div>

        <div>
          <h3>{currentTotal}</h3>
          <p>This Week</p>
        </div>
      </div>

      <div className="comparison-result">
        <h3>
          {difference > 0 ? "+" : ""}
          {difference}
        </h3>
        <p>{message}</p>
      </div>
    </section>
  );
}

export default WeeklyComparison;
