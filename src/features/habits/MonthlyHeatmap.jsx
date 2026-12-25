
function MonthlyHeatmap({
  habits = [],
  selectedMonth = new Date().getMonth(),
  selectedYear = new Date().getFullYear()
}) {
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
  ).toLocaleString("default", {
    month: "long"
  });

  function getDateString(day) {
    return (
      `${selectedYear}-` +
      `${String(selectedMonth + 1).padStart(2, "0")}-` +
      `${String(day).padStart(2, "0")}`
    );
  }

  function getCompletionCount(day) {
    const date = getDateString(day);

    return habits.filter(habit =>
      (habit.completedDates || []).includes(date)
    ).length;
  }

  function getColor(count) {
    if (count === 0) return "#eeeaf5";

    const percentage = count / Math.max(habits.length, 1);

    if (percentage <= 0.25) return "#ddd6fe";
    if (percentage <= 0.5) return "#a78bfa";
    if (percentage <= 0.75) return "#8b5cf6";

    return "#5b21b6";
  }

  function getTextColor(count) {
    if (count === 0 || count / Math.max(habits.length, 1) <= 0.5) {
      return "#25213a";
    }

    return "#ffffff";
  }

  return (
    <section className="heatmap-card">

      <h2>🗓️ Monthly Habit Heatmap</h2>

      <h3 className="heatmap-month-title">
        {monthName} {selectedYear}
      </h3>

      <div className="heatmap-grid">

        {weekdays.map(day => (
          <div
            className="heatmap-weekday"
            key={day}
            style={{
              color: "var(--text-color)",
              fontWeight: 700
            }}
          >
            {day}
          </div>
        ))}

        {Array.from({ length: firstDay }, (_, index) => (
          <div
            className="heatmap-empty"
            key={`empty-${index}`}
          />
        ))}

        {days.map(day => {
          const count = getCompletionCount(day);

          return (
            <div
              className="heatmap-day"
              key={day}
              title={`${day}: ${count} habits completed`}
              style={{
                backgroundColor: getColor(count),
                color: getTextColor(count),
                fontWeight: 700,
                opacity: 1
              }}
            >
              {day}
            </div>
          );
        })}

      </div>

      <div className="heatmap-legend">
        <span>Less</span>
        <span className="legend-box level-0" />
        <span className="legend-box level-1" />
        <span className="legend-box level-2" />
        <span className="legend-box level-3" />
        <span className="legend-box level-4" />
        <span>More</span>
      </div>

      <p className="heatmap-message">
        Every square represents one day of your progress. 🌱
      </p>

    </section>
  );
}

export default MonthlyHeatmap;
