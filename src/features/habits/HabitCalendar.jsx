
import { useState } from "react";

function getToday() {
  const date = new Date();

  return (
    date.getFullYear() +
    "-" +
    String(date.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(date.getDate()).padStart(2, "0")
  );
}

function HabitCalendar({ completedDates = [] }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const safeCompletedDates = Array.isArray(completedDates)
    ? completedDates
    : [];

  const completedSet = new Set(safeCompletedDates);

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
      year +
      "-" +
      String(month + 1).padStart(2, "0") +
      "-" +
      String(day).padStart(2, "0")
    );
  }

  const completedCount = Array.from(
    { length: daysInMonth },
    (_, index) => index + 1
  ).filter(day => completedSet.has(formatDate(day))).length;

  const percentage = Math.round(
    (completedCount / daysInMonth) * 100
  );

  return (
    <section className="flex min-w-0 flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-700 dark:bg-slate-800">

      {/* HEADER */}
      <div className="flex items-center justify-between gap-2">

        <button
          type="button"
          onClick={() => changeMonth(-1)}
          aria-label="Previous month"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-lg font-bold text-slate-700 transition hover:bg-indigo-100 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:hover:bg-indigo-900"
        >
          ←
        </button>

        <h3 className="text-center text-base font-bold text-slate-800 sm:text-lg dark:text-white">
          {monthName} {year}
        </h3>

        <button
          type="button"
          onClick={() => changeMonth(1)}
          aria-label="Next month"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-lg font-bold text-slate-700 transition hover:bg-indigo-100 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:hover:bg-indigo-900"
        >
          →
        </button>

      </div>

      {/* CALENDAR GRID */}
      <div
        className="grid grid-cols-7 gap-1.5 sm:gap-2"
        role="group"
        aria-label={`${monthName} ${year} habit calendar`}
      >

        {/* WEEKDAY HEADINGS */}
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
          <div
            key={day}
            className="flex items-center justify-center py-2 text-[10px] font-bold uppercase tracking-wide text-slate-500 sm:text-xs dark:text-slate-400"
          >
            {day}
          </div>
        ))}

        {/* EMPTY CELLS */}
        {Array.from({ length: firstDay }).map((_, index) => (
          <div
            key={`empty-${index}`}
            aria-hidden="true"
            className="aspect-square"
          />
        ))}

        {/* DATE CELLS */}
        {Array.from({ length: daysInMonth }, (_, index) => {
          const day = index + 1;
          const dateString = formatDate(day);

          const completed = completedSet.has(dateString);
          const isToday = dateString === today;
          const isFuture = dateString > today;

          let statusClass =
            "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900";

          let statusText = "Not completed";

          if (completed) {
            statusClass =
              "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-700";
            statusText = "Completed";
          } else if (isToday) {
            statusClass =
              "bg-indigo-100 text-indigo-700 border-indigo-400 ring-2 ring-indigo-400 ring-offset-1 dark:bg-indigo-900/60 dark:text-indigo-300 dark:border-indigo-500 dark:ring-offset-slate-800";
            statusText = "Today";
          } else if (isFuture) {
            statusClass =
              "bg-slate-100 text-slate-400 border-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:border-slate-600";
            statusText = "Future date";
          }

          return (
            <div
              key={day}
              className={`flex aspect-square min-w-0 items-center justify-center rounded-lg border text-xs font-semibold transition sm:text-sm ${statusClass}`}
              title={`${dateString}: ${statusText}`}
              aria-label={`${dateString}: ${statusText}`}
              aria-current={isToday ? "date" : undefined}
            >
              {day}
            </div>
          );
        })}

      </div>

      {/* LEGEND */}
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-xs dark:border-slate-700">

        <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          Completed
        </span>

        <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
          Missed
        </span>

        <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
          Today
        </span>

        <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
          Future
        </span>

      </div>

      {/* MONTHLY SUMMARY */}
      <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 dark:border-indigo-900 dark:bg-indigo-950/40">

        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-indigo-800 dark:text-indigo-300">
            Monthly Progress
          </span>

          <span className="text-sm font-bold text-indigo-700 dark:text-indigo-300">
            {percentage}%
          </span>
        </div>

        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-indigo-200 dark:bg-slate-700"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Monthly habit completion progress"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p className="mt-3 text-center text-xs font-medium text-indigo-700 dark:text-indigo-300">
          Monthly completed: {completedCount}/{daysInMonth} days
        </p>

      </div>

    </section>
  );
}

export default HabitCalendar;
