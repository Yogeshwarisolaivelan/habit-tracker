
import { motion } from "framer-motion";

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
    <motion.section
      className="daily-summary"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h2>☀️ Today's Summary</h2>

      <div className="daily-summary-stats">
        <div>
          <h3>{completed}/{total}</h3>
          <p>Habits Completed</p>
        </div>

        <div>
          <motion.h3
            key={percentage}
            initial={{ scale: 0.7 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            {percentage}%
          </motion.h3>
          <p>Daily Progress</p>
        </div>
      </div>

      <div className="daily-summary-bar">
        <motion.div
          className="daily-summary-fill"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{
            duration: 0.9,
            ease: "easeInOut"
          }}
        />
      </div>

      <motion.p
        className="daily-summary-message"
        key={message}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {message}
      </motion.p>
    </motion.section>
  );
}

export default DailySummary;
