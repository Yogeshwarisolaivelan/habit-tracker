
import { useNavigate } from "react-router-dom";

function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="not-found flex min-h-[70vh] flex-col items-center justify-center gap-5 px-4 py-10 text-center">

      <h1 className="text-6xl font-extrabold sm:text-8xl">
        404
      </h1>

      <h2 className="text-xl font-bold sm:text-2xl">
        Oops! Page Not Found ❌
      </h2>

      <p className="max-w-md text-sm leading-relaxed sm:text-base">
        The page you're looking for doesn't exist.
      </p>

      <button
        onClick={() => navigate("/dashboard")}
        className="rounded-xl px-6 py-3 font-semibold transition hover:opacity-80"
      >
        🏠 Back to Dashboard
      </button>

    </div>
  );
}

export default NotFoundPage;
