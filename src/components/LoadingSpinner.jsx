function LoadingSpinner({ message = "Loading..." }) {
  return (
    <div className="loading-container flex min-h-[200px] flex-col items-center justify-center gap-4 p-6">
      <div className="loading-spinner h-10 w-10 animate-spin rounded-full border-4 border-current border-t-transparent"></div>

      <p className="text-sm font-medium sm:text-base">
        {message}
      </p>
    </div>
  );
}

export default LoadingSpinner;