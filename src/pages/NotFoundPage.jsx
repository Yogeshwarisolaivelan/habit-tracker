import { useNavigate } from "react-router-dom";

function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="not-found">
      <h1>404</h1>

      <h2>Oops! Page Not Found ❌</h2>

      <p>
        The page you're looking for doesn't exist.
      </p>

      <button onClick={() => navigate("/dashboard")}>
        🏠 Back to Dashboard
      </button>
    </div>
  );
}

export default NotFoundPage;