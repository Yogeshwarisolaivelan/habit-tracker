
function MonthlyAnalytics({
  habits = [],
  selectedMonth = new Date().getMonth(),
  selectedYear = new Date().getFullYear()
}) {
  const today = new Date();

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
  ).toLocaleString("default", {
    month: "long"
  });

  // Calculate individual habit progress
  const habitStats = habits.map(habit => {
    const completedDates = [
      ...new Set(habit.completedDates || [])
    ];

    const completedCount = completedDates.filter(date => {
      const [year, month, day] = date.split("-").map(Number);

      return (
        year === selectedYear &&
        month === selectedMonth + 1 &&
        day >= 1 &&
        day <= daysPassed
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

  // Overall statistics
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
    <div className="analytics-card">

      <h2>📊 Monthly Analytics</h2>

      <p>
        {monthName} {selectedYear}
      </p>

      {/* OVERALL STATISTICS */}

      <div className="analytics-stats">

        <div>
          <h3>{totalCompleted}</h3>
          <p>Completed</p>
        </div>

        <div>
          <h3>{percentage}%</h3>
          <p>Progress</p>
        </div>

        <div>
          <h3>{activeHabits}</h3>
          <p>Active Habits</p>
        </div>

      </div>

      {/* OVERALL PROGRESS BAR */}

      <div className="analytics-bar">
        <div
          className="analytics-fill"
          style={{
            width: `${percentage}%`,
            transition: "width 0.6s ease"
          }}
        />
      </div>

      <p className="analytics-message">
        {isFutureMonth
          ? "Your next month's progress starts soon! 🌱"
          : percentage === 100 && totalPossible > 0
            ? "Amazing! You completed all your planned habits! 🎉"
            : percentage >= 50
              ? "Great progress! Keep going! 🌟"
              : "Keep building your consistency! 🌱"}
      </p>

      {/* INDIVIDUAL HABIT PROGRESS */}

      <div className="monthly-habit-progress">

        <h3>Individual Habit Progress</h3>

        {habitStats.length === 0 ? (
          <p>No habits available yet.</p>
        ) : (
          habitStats.map((habit, index) => (
            <div
              className="monthly-habit-item"
              key={`${habit.name}-${index}`}
            >

              <div className="monthly-habit-info">
                <strong>{habit.name}</strong>

                <span>
                  {habit.completedCount} / {daysPassed} days
                </span>
              </div>

              <div className="analytics-bar">
                <div
                  className="analytics-fill"
                  style={{
                    width: `${habit.progress}%`,
                    transition: "width 0.6s ease"
                  }}
                />
              </div>

              <p>{habit.progress}%</p>

            </div>
          ))
        )}

      </div>

    </div>
  );
}

export default MonthlyAnalytics;
