
function LoadingSpinner({ message = "Loading..." }) {
  return (
    <div className="flex min-h-[200px] w-full flex-col items-center justify-center gap-4 p-6 text-[var(--text-color)]">
      <div
        className="h-10 w-10 animate-spin rounded-full border-4 border-current border-t-transparent"
        role="status"
        aria-label="Loading"
      />

      <p className="text-center text-sm font-medium sm:text-base">
        {message}
      </p>
    </div>
  );
}

export default LoadingSpinner;
