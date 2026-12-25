
import { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { useUser } from "../context/UserContext";
import useToday from "../hooks/useToday";

import MonthlyAnalytics from "../features/habits/MonthlyAnalytics";
import MonthlyHeatmap from "../features/habits/MonthlyHeatmap";
import WeeklyChart from "../features/habits/WeeklyChart";
import WeeklyComparison from "../features/habits/WeeklyComparison";
import DailySummary from "../features/habits/DailySummary";

function isValidDate(date) {
  if (typeof date !== "string") return false;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const [year, month, day] = date.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function AnalyticsPage() {
  const habits = useSelector(
    state => state.habits.habits || []
  );

  const { currentUser } = useUser();

  // Updates automatically when the local date changes
  const today = useToday();

  const [selectedMonth, setSelectedMonth] = useState(
    Number(today.split("-")[1]) - 1
  );

  const [selectedYear, setSelectedYear] = useState(
    Number(today.split("-")[0])
  );

  const [todayYear, todayMonth, todayDay] = today
    .split("-")
    .map(Number);

  const monthNames = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
  ];

  const monthlyStats = useMemo(() => {
    const daysInMonth = new Date(
      selectedYear,
      selectedMonth + 1,
      0
    ).getDate();

    const isCurrentMonth =
      selectedYear === todayYear &&
      selectedMonth === todayMonth - 1;

    const isFutureMonth =
      new Date(selectedYear, selectedMonth, 1) >
      new Date(todayYear, todayMonth - 1, 1);

    const daysToCount = isFutureMonth
      ? 0
      : isCurrentMonth
        ? todayDay
        : daysInMonth;

    let totalCompletions = 0;
    const activeDays = new Set();

    const habitStats = habits.map(habit => {
      const completedDates = [
        ...new Set(
          (Array.isArray(habit.completedDates)
            ? habit.completedDates
            : []
          ).filter(date => {
            if (!isValidDate(date)) return false;

            const [year, month, day] = date
              .split("-")
              .map(Number);

            return (
              year === selectedYear &&
              month === selectedMonth + 1 &&
              day <= daysToCount &&
              date <= today
            );
          })
        )
      ];

      completedDates.forEach(date => activeDays.add(date));

      totalCompletions += completedDates.length;

      return {
        id: habit.id,
        name: habit.name,
        count: completedDates.length
      };
    });

    const totalPossible = habits.length * daysToCount;

    const completionRate = totalPossible > 0
      ? Math.min(
          100,
          Math.round(
            (totalCompletions / totalPossible) * 100
          )
        )
      : 0;

    const bestHabit = [...habitStats].sort(
      (a, b) => b.count - a.count
    )[0];

    return {
      daysInMonth,
      daysToCount,
      totalCompletions,
      activeDays: activeDays.size,
      completionRate,
      bestHabit:
        bestHabit && bestHabit.count > 0
          ? bestHabit.name
          : "No completions yet",
      habitStats
    };
  }, [
    habits,
    selectedMonth,
    selectedYear,
    today,
    todayYear,
    todayMonth,
    todayDay
  ]);

  const displayName =
    currentUser?.username ||
    currentUser?.name ||
    "User";

  return (
    <main className="analytics-page">

      <div className="analytics-header">
        <div>
          <h1>📊 Analytics Dashboard</h1>
          <p>Welcome, {displayName}!</p>
          <p>
            Track your progress and celebrate your consistency.
          </p>
        </div>
      </div>

      {/* MONTH AND YEAR SELECTION */}

      <section className="analytics-filter">

        <div>
          <label htmlFor="analytics-month">
            Change Month
          </label>

          <select
            id="analytics-month"
            value={selectedMonth}
            onChange={e =>
              setSelectedMonth(Number(e.target.value))
            }
          >
            {monthNames.map((month, index) => (
              <option value={index} key={month}>
                {month}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="analytics-year">
            Change Year
          </label>

          <select
            id="analytics-year"
            value={selectedYear}
            onChange={e =>
              setSelectedYear(Number(e.target.value))
            }
          >
            {Array.from(
              { length: 7 },
              (_, index) => todayYear - 3 + index
            ).map(year => (
              <option value={year} key={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

      </section>

      {/* MONTHLY OVERVIEW */}

      <section className="analytics-overview">

        <h2>
          {monthNames[selectedMonth]} {selectedYear} Overview
        </h2>

        <div className="analytics-cards">

          <div className="analytics-card">
            <h3>Total Habits</h3>
            <p>{habits.length}</p>
          </div>

          <div className="analytics-card">
            <h3>Total Completions</h3>
            <p>{monthlyStats.totalCompletions}</p>
          </div>

          <div className="analytics-card">
            <h3>Active Days</h3>
            <p>{monthlyStats.activeDays}</p>
          </div>

          <div className="analytics-card">
            <h3>Completion Rate</h3>
            <p>{monthlyStats.completionRate}%</p>
          </div>

        </div>

      </section>

      {/* BEST PERFORMING HABIT */}

      <section className="analytics-card best-habit-card">
        <h3>🏆 Best Performing Habit</h3>
        <p>{monthlyStats.bestHabit}</p>
      </section>

      {/* HABIT-WISE MONTHLY STATISTICS */}

      <section className="analytics-section">

        <h2>📈 Habit-wise Monthly Performance</h2>

        {monthlyStats.habitStats.length === 0 ? (
          <p>No habits available yet.</p>
        ) : (
          <div className="analytics-habit-list">

            {monthlyStats.habitStats.map((habit, index) => {
              const percentage =
                monthlyStats.daysToCount > 0
                  ? Math.round(
                      (habit.count / monthlyStats.daysToCount) * 100
                    )
                  : 0;

              return (
                <div
                  className="analytics-habit-item"
                  key={habit.id ?? `${habit.name}-${index}`}
                >

                  <div className="analytics-habit-info">
                    <strong>{habit.name}</strong>
                    <span>
                      {habit.count} completions
                    </span>
                  </div>

                  <div className="analytics-progress-track">
                    <div
                      className="analytics-progress-fill"
                      style={{
                        width: `${Math.min(percentage, 100)}%`
                      }}
                    />
                  </div>

                  <span>{percentage}%</span>

                </div>
              );
            })}

          </div>
        )}

      </section>

      {/* MONTHLY ANALYTICS */}

      <section className="analytics-section">
        <MonthlyAnalytics
          habits={habits}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
        />
      </section>

      {/* MONTHLY HEATMAP */}

      <section className="analytics-section">
        <MonthlyHeatmap
          habits={habits}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
        />
      </section>

      {/* WEEKLY ACTIVITY */}

      <section className="analytics-section">
        <h2>📊 Weekly Activity</h2>
        <WeeklyChart habits={habits} />
      </section>

      {/* WEEKLY COMPARISON */}

      <section className="analytics-section">
        <h2>⚖️ Weekly Comparison</h2>
        <WeeklyComparison habits={habits} />
      </section>

      {/* DAILY SUMMARY */}

      <section className="analytics-section">
        <h2>🌱 Daily Summary</h2>
        <DailySummary habits={habits} />
      </section>

    </main>
  );
}

export default AnalyticsPage;
