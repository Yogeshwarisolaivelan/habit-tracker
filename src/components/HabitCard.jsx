
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

function HabitCard({
  habit,
  completedToday,
  onToggle,
  onEdit,
  onDelete,
  children
}) {
  return (
    <motion.div
      className="habit-card flex flex-col gap-4 p-5"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -4 }}
    >
      {/* Habit Information */}
      <div className="flex flex-col gap-2">
        <h3 className="text-xl font-semibold">
          {habit.name}
        </h3>

        <p className="text-sm leading-relaxed">
          {habit.description}
        </p>
      </div>

      {/* Animated Completion Status */}
      <AnimatePresence mode="wait">
        <motion.span
          key={completedToday ? "completed" : "pending"}
          className={`${
            completedToday ? "completed" : "pending"
          } inline-flex w-fit items-center rounded-full px-3 py-1 text-sm font-medium`}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.2 }}
        >
          {completedToday ? "Completed ✓" : "Pending"}
        </motion.span>
      </AnimatePresence>

      {/* Streak, Calendar and Achievements */}
      {children}

      {/* Action Buttons */}
      <div className="button-group flex flex-wrap items-center gap-2">

        <motion.button
          className="complete-btn rounded-lg px-4 py-2 text-sm font-medium transition"
          type="button"
          onClick={() => onToggle(habit.id)}
          whileTap={{ scale: 0.92 }}
        >
          {completedToday ? "Undo" : "Complete"}
        </motion.button>

        <motion.button
          className="edit-btn rounded-lg px-4 py-2 text-sm font-medium transition"
          type="button"
          onClick={() => onEdit(habit)}
          whileTap={{ scale: 0.92 }}
        >
          Edit
        </motion.button>

        <motion.button
          className="delete-btn rounded-lg px-4 py-2 text-sm font-medium transition"
          type="button"
          onClick={() => onDelete(habit.id)}
          whileTap={{ scale: 0.92 }}
        >
          Delete
        </motion.button>

        <motion.div whileTap={{ scale: 0.96 }}>
          <Link
            to={`/habit/${habit.id}`}
            className="details-btn inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium transition"
          >
            View Details
          </Link>
        </motion.div>

      </div>
    </motion.div>
  );
}

export default HabitCard;
