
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
          (
            Array.isArray(habit.completedDates)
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
        color: habit.color || "#6366f1",
        count: completedDates.length
      };
    });

    const totalPossible = habits.length * daysToCount;

    const completionRate =
      totalPossible > 0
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

  const selectClass =
    "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:border-indigo-400 dark:focus:ring-indigo-900";

  const sectionClass =
    "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-800";

  return (
    <main className="analytics-page mx-auto w-full max-w-7xl space-y-6 px-4 py-6 text-slate-800 sm:px-6 lg:px-8 dark:text-slate-100">

      {/* HEADER */}
      <header className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-lg sm:p-8">
        <h1 className="text-2xl font-bold sm:text-3xl">
          📊 Analytics Dashboard
        </h1>

        <p className="mt-2 text-indigo-100">
          Welcome, {displayName}!
        </p>

        <p className="mt-1 text-sm text-indigo-100">
          Track your progress and celebrate your consistency.
        </p>
      </header>

      {/* MONTH AND YEAR FILTER */}
      <section className={`${sectionClass} grid grid-cols-1 gap-5 sm:grid-cols-2`}>
        <div className="space-y-2">
          <label
            htmlFor="analytics-month"
            className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            Change Month
          </label>

          <select
            id="analytics-month"
            className={selectClass}
            value={selectedMonth}
            onChange={event =>
              setSelectedMonth(Number(event.target.value))
            }
          >
            {monthNames.map((month, index) => (
              <option value={index} key={month}>
                {month}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="analytics-year"
            className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            Change Year
          </label>

          <select
            id="analytics-year"
            className={selectClass}
            value={selectedYear}
            onChange={event =>
              setSelectedYear(Number(event.target.value))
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
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">
          {monthNames[selectedMonth]} {selectedYear} Overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Total Habits",
              value: habits.length,
              icon: "🎯",
              color: "text-indigo-600 dark:text-indigo-400"
            },
            {
              title: "Total Completions",
              value: monthlyStats.totalCompletions,
              icon: "✅",
              color: "text-emerald-600 dark:text-emerald-400"
            },
            {
              title: "Active Days",
              value: monthlyStats.activeDays,
              icon: "📅",
              color: "text-sky-600 dark:text-sky-400"
            },
            {
              title: "Completion Rate",
              value: `${monthlyStats.completionRate}%`,
              icon: "📈",
              color: "text-violet-600 dark:text-violet-400"
            }
          ].map(item => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-slate-700 dark:bg-slate-800"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  {item.title}
                </h3>

                <span className="text-2xl">{item.icon}</span>
              </div>

              <p className={`mt-3 text-3xl font-bold ${item.color}`}>
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* BEST HABIT */}
      <section className={`${sectionClass} border-l-4 border-amber-400`}>
        <h3 className="font-semibold text-slate-700 dark:text-slate-200">
          🏆 Best Performing Habit
        </h3>

        <p className="mt-2 text-xl font-bold text-amber-600 dark:text-amber-400">
          {monthlyStats.bestHabit}
        </p>
      </section>

      {/* HABIT-WISE PERFORMANCE */}
      <section className={`${sectionClass} space-y-5`}>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">
          📈 Habit-wise Monthly Performance
        </h2>

        {monthlyStats.habitStats.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-5 text-center text-slate-500 dark:bg-slate-700 dark:text-slate-300">
            No habits available yet.
          </p>
        ) : (
          <div className="space-y-6">
            {monthlyStats.habitStats.map((habit, index) => {
              const percentage =
                monthlyStats.daysToCount > 0
                  ? Math.round(
                      (habit.count / monthlyStats.daysToCount) * 100
                    )
                  : 0;

              return (
                <div
                  key={habit.id ?? `${habit.name}-${index}`}
                  className="space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {habit.name}
                    </strong>

                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      {habit.count} completions · {percentage}%
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(percentage, 100)}%`,
                        backgroundColor: habit.color
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* MONTHLY ANALYTICS */}
      <section className={sectionClass}>
        <MonthlyAnalytics
          habits={habits}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
        />
      </section>

      {/* MONTHLY HEATMAP */}
      <section className={sectionClass}>
        <MonthlyHeatmap
          habits={habits}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
        />
      </section>

      {/* WEEKLY ACTIVITY */}
      <section className={sectionClass}>
        <h2 className="mb-5 text-lg font-bold text-slate-800 dark:text-white">
          📊 Weekly Activity
        </h2>

        <WeeklyChart habits={habits} />
      </section>

      {/* WEEKLY COMPARISON */}
      <section className={sectionClass}>
        <h2 className="mb-5 text-lg font-bold text-slate-800 dark:text-white">
          ⚖️ Weekly Comparison
        </h2>

        <WeeklyComparison habits={habits} />
      </section>

      {/* DAILY SUMMARY */}
      <section className={sectionClass}>
        <h2 className="mb-5 text-lg font-bold text-slate-800 dark:text-white">
          🌱 Daily Summary
        </h2>

        <DailySummary habits={habits} />
      </section>

    </main>
  );
}

export default AnalyticsPage;