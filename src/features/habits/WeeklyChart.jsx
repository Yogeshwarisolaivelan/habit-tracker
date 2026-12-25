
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
    <section className="weekly-chart flex min-w-0 flex-col gap-4 rounded-xl p-4 sm:p-6">

      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-bold sm:text-xl">
          📈 Weekly Progress
        </h2>

        <p className="text-sm">
          Your completed habits this week
        </p>
      </div>

      <div className="chart-bars flex min-w-0 items-end justify-around gap-2 sm:gap-4">
        {weekData.map(item => (
          <div
            className="chart-column flex min-w-0 flex-1 flex-col items-center gap-2"
            key={item.date}
          >
            <span className="chart-count text-xs font-semibold sm:text-sm">
              {item.count}
            </span>

            <div className="chart-bar-background flex h-36 w-full max-w-12 items-end overflow-hidden rounded-lg sm:h-44">
              <div
                className="chart-bar-fill w-full rounded-lg transition-all duration-500"
                style={{
                  height: `${(item.count / maxCount) * 100}%`
                }}
              />
            </div>

            <span className="chart-day text-xs font-medium sm:text-sm">
              {item.day}
            </span>
          </div>
        ))}
      </div>

    </section>
  );
}

export default WeeklyChart;
