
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
      className="flex h-full flex-col gap-4 overflow-hidden rounded-2xl border border-slate-200 border-t-4 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-lg dark:border-slate-700 dark:bg-slate-800"
      style={{
        borderTopColor: habit.color || "#6366f1"
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -4 }}
    >
      {/* HABIT INFORMATION */}
      <div className="flex flex-col gap-2">
        <h3 className="break-words text-xl font-semibold text-slate-800 dark:text-slate-100">
          {habit.name}
        </h3>

        {habit.description && (
          <p className="break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {habit.description}
          </p>
        )}
      </div>

      {/* COMPLETION STATUS */}
      <AnimatePresence mode="wait">
        <motion.span
          key={completedToday ? "completed" : "pending"}
          className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-sm font-semibold ${
            completedToday
              ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
              : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
          }`}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.2 }}
        >
          {completedToday ? "Completed ✓" : "Pending"}
        </motion.span>
      </AnimatePresence>

      {/* STREAK, CALENDAR AND ACHIEVEMENTS */}
      {children && (
        <div className="flex flex-col gap-4 text-slate-700 dark:text-slate-200">
          {children}
        </div>
      )}

      {/* ACTION BUTTONS */}
      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4 dark:border-slate-700">

        <motion.button
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800"
          type="button"
          onClick={() => onToggle(habit.id)}
          whileTap={{ scale: 0.92 }}
        >
          {completedToday ? "Undo" : "Complete"}
        </motion.button>

        <motion.button
          className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 dark:focus:ring-offset-slate-800"
          type="button"
          onClick={() => onEdit(habit)}
          whileTap={{ scale: 0.92 }}
        >
          Edit
        </motion.button>

        <motion.button
          className="inline-flex items-center justify-center rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 dark:focus:ring-offset-slate-800"
          type="button"
          onClick={() => onDelete(habit.id)}
          whileTap={{ scale: 0.92 }}
        >
          Delete
        </motion.button>

        <motion.div whileTap={{ scale: 0.96 }}>
          <Link
            to={`/habit/${habit.id}`}
            className="inline-flex items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 dark:hover:bg-indigo-900"
          >
            View Details
          </Link>
        </motion.div>

      </div>
    </motion.div>
  );
}

export default HabitCard;
