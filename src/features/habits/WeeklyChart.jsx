
function WeeklyChart({ habits = [] }) {
  const today = new Date();

  // Find Monday of the current week
  const monday = new Date(today);
  const day = monday.getDay();

  monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1));

  const weekData = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);

    const dateString =
      date.getFullYear() + "-" +
      String(date.getMonth() + 1).padStart(2, "0") + "-" +
      String(date.getDate()).padStart(2, "0");

    const count = habits.filter(habit =>
      (habit.completedDates || []).includes(dateString)
    ).length;

    weekData.push({
      day: date.toLocaleDateString("en-US", {
        weekday: "short"
      }),
      count,
      date: dateString
    });
  }

  const maxCount = Math.max(
    1,
    ...weekData.map(item => item.count)
  );

  return (
    <section className="weekly-chart">
      <h2>📈 Weekly Progress</h2>
      <p>Your completed habits this week</p>

      <div className="chart-bars">
        {weekData.map(item => (
          <div className="chart-column" key={item.date}>
            <span className="chart-count">
              {item.count}
            </span>

            <div className="chart-bar-background">
              <div
                className="chart-bar-fill"
                style={{
                  height: `${(item.count / maxCount) * 100}%`
                }}
              />
            </div>

            <span className="chart-day">
              {item.day}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default WeeklyChart;
