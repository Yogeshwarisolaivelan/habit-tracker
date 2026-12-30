
import { useNavigate } from "react-router-dom";

function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <main className="flex min-h-[70vh] w-full flex-col items-center justify-center gap-5 px-4 py-10 text-center text-[var(--text-color)]">

      <h1 className="text-6xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400 sm:text-8xl">
        404
      </h1>

      <h2 className="text-xl font-bold text-[var(--heading-color)] sm:text-2xl">
        Oops! Page Not Found ❌
      </h2>

      <p className="max-w-md text-sm leading-relaxed text-[var(--muted-color)] sm:text-base">
        The page you're looking for doesn't exist.
      </p>

      <button
        type="button"
        onClick={() => navigate("/dashboard")}
        className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-md transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 active:scale-95"
      >
        🏠 Back to Dashboard
      </button>

    </main>
  );
}

export default NotFoundPage;
