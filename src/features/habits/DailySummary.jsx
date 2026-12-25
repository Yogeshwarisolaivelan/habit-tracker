
function DailySummary({ habits = [] }) {
  const today = new Date();

  const dateString =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

  const completed = habits.filter(habit =>
    (habit.completedDates || []).includes(dateString)
  ).length;

  const total = habits.length;

  const percentage = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  const message =
    total === 0
      ? "Add your first habit to get started!"
      : percentage === 100
      ? "Amazing! All habits completed! 🎉"
      : percentage >= 50
      ? "Great progress! Keep going! 🌟"
      : "Every small step counts! 🌱";

  return (
    <section className="daily-summary">
      <h2>☀️ Today's Summary</h2>

      <div className="daily-summary-stats">
        <div>
          <h3>{completed}/{total}</h3>
          <p>Habits Completed</p>
        </div>

        <div>
          <h3>{percentage}%</h3>
          <p>Daily Progress</p>
        </div>
      </div>

      <div className="daily-summary-bar">
        <div
          className="daily-summary-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="daily-summary-message">{message}</p>
    </section>
  );
}

export default DailySummary;
