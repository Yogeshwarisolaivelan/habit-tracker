
import { Link } from "react-router-dom";

function HabitCard({
  habit,
  completedToday,
  onToggle,
  onEdit,
  onDelete,
  children
}) {
  return (
    <div className="habit-card">
      <h3>{habit.name}</h3>

      <p>{habit.description}</p>

      <span
        className={completedToday ? "completed" : "pending"}
      >
        {completedToday ? "Completed ✓" : "Pending"}
      </span>

      {/* Streak, Calendar and Achievements */}
      {children}

      {/* Action Buttons */}
      <div className="button-group">

        <button
          className="complete-btn"
          type="button"
          onClick={() => onToggle(habit.id)}
        >
          {completedToday ? "Undo" : "Complete"}
        </button>

        <button
          className="edit-btn"
          type="button"
          onClick={() => onEdit(habit)}
        >
          Edit
        </button>

        <button
          className="delete-btn"
          type="button"
          onClick={() => onDelete(habit.id)}
        >
          Delete
        </button>

        <Link
          to={`/habit/${habit.id}`}
          className="details-btn"
        >
          View Details
        </Link>

      </div>
    </div>
  );
}

export default HabitCard;
