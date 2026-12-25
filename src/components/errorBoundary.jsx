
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
        <div className="error-boundary flex min-h-screen flex-col items-center justify-center gap-5 px-4 py-8 text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Something went wrong! ⚠️
          </h2>

          <p className="text-sm sm:text-base">
            Please refresh or try again.
          </p>

          <button
            type="button"
            className="rounded-lg px-6 py-3 font-semibold transition hover:scale-105"
            onClick={() => window.location.reload()}
          >
            Reload App
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
