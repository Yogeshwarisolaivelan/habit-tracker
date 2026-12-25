
import { useState } from "react";

function getToday() {
  const date = new Date();

  return (
    date.getFullYear() + "-" +
    String(date.getMonth() + 1).padStart(2, "0") + "-" +
    String(date.getDate()).padStart(2, "0")
  );
}

function HabitCalendar({ completedDates = [] }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const today = getToday();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthName = currentDate.toLocaleString("default", {
    month: "long"
  });

  function changeMonth(amount) {
    setCurrentDate(new Date(year, month + amount, 1));
  }

  function formatDate(day) {
    return (
      year + "-" +
      String(month + 1).padStart(2, "0") + "-" +
      String(day).padStart(2, "0")
    );
  }

  const completedCount = Array.from(
    { length: daysInMonth },
    (_, index) => index + 1
  ).filter(day => completedDates.includes(formatDate(day))).length;

  const percentage = Math.round(
    (completedCount / daysInMonth) * 100
  );

  return (
    <div className="habit-calendar">

      <div className="calendar-header">
        <button type="button" onClick={() => changeMonth(-1)}>
          ←
        </button>

        <h3>{monthName} {year}</h3>

        <button type="button" onClick={() => changeMonth(1)}>
          →
        </button>
      </div>

      <div className="calendar-grid">

        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
          <div className="calendar-day-name" key={day}>
            {day}
          </div>
        ))}

        {Array.from({ length: firstDay }).map((_, index) => (
          <div key={`empty-${index}`} />
        ))}

        {Array.from({ length: daysInMonth }, (_, index) => {
          const day = index + 1;
          const dateString = formatDate(day);

          const completed = completedDates.includes(dateString);
          const isToday = dateString === today;
          const isFuture = dateString > today;

          let statusClass = "calendar-missed";

          if (completed) {
            statusClass = "calendar-completed";
          } else if (isToday) {
            statusClass = "calendar-today";
          } else if (isFuture) {
            statusClass = "calendar-future";
          }

          return (
            <div
              key={day}
              className={`calendar-date ${statusClass}`}
              title={
                completed ? "Completed" :
                isToday ? "Today" :
                isFuture ? "Future date" :
                "Not completed"
              }
            >
              {day}
            </div>
          );
        })}

      </div>

      <div className="calendar-legend">
        <span>🟢 Completed</span>
        <span>🔴 Missed</span>
        <span>🔵 Today</span>
        <span>⚪ Future</span>
      </div>

      <p className="calendar-summary">
        Monthly completed: {completedCount}/{daysInMonth} days ({percentage}%)
      </p>

    </div>
  );
}

export default HabitCalendar;
