
import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true
    };
  }

  componentDidCatch(error, info) {
    console.error("Component Error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen w-full flex-col items-center justify-center gap-5 bg-[var(--app-bg)] px-4 py-8 text-center text-[var(--text-color)]">

          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-3xl dark:bg-amber-950">
            ⚠️
          </div>

          <h2 className="text-2xl font-bold text-[var(--heading-color)] sm:text-3xl">
            Something went wrong!
          </h2>

          <p className="max-w-md text-sm text-[var(--muted-color)] sm:text-base">
            Please refresh or try again.
          </p>

          <button
            type="button"
            className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white shadow-md transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 active:scale-95"
            onClick={() => window.location.reload()}
          >
            Reload App
          </button>

        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
