
import { useState, useEffect } from "react";

// Get today's date
function getToday() {
  const date = new Date();

  return (
    date.getFullYear() + "-" +
    String(date.getMonth() + 1).padStart(2, "0") + "-" +
    String(date.getDate()).padStart(2, "0")
  );
}

// Custom Hook
function useToday() {
  const [today, setToday] = useState(getToday());

  useEffect(() => {
    const interval = setInterval(() => {
      setToday(getToday());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  return today;
}

export default useToday;
