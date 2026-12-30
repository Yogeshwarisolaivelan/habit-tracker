
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { login } from "./authSlice";
import { setHabits } from "../habits/habitsSlice";
import { setUnlockedAchievements } from "../achievements/achievementsSlice";

import {
  loadUserHabits,
  loadUserAchievements
} from "../../app/localStorage";

// Eye / Eye-off icon
function EyeIcon({ visible }) {
  return visible ? (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 9 7 9 7a15 15 0 0 1-3 3.8" />
      <path d="M6.6 6.6C4.2 8.1 3 12 3 12s4 7 9 7a9.8 9.8 0 0 0 4-.8" />
    </svg>
  ) : (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function Auth() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const passwordStrength =
    password.length < 8
      ? "Weak"
      : password.length < 12
        ? "Medium"
        : "Strong";

  const strengthColor = {
    weak: "text-red-500",
    medium: "text-yellow-500",
    strong: "text-green-500"
  };

  // Load all data belonging to the selected user
  function loadUserData(user) {
    const safeUser = {
      name: user.name,
      email: user.email
    };

    dispatch(setHabits(loadUserHabits(user.email)));

    dispatch(
      setUnlockedAchievements(
        loadUserAchievements(user.email)
      )
    );

    localStorage.setItem(
      "habitCurrentUser",
      JSON.stringify(safeUser)
    );

    dispatch(login(safeUser));
  }

  function handleSubmit(e) {
    e.preventDefault();

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (isRegister && !cleanName) {
      alert("Please enter your name.");
      return;
    }

    if (!cleanEmail) {
      alert("Please enter your email.");
      return;
    }

    if (password.length < 8) {
      alert("Password must contain at least 8 characters.");
      return;
    }

    if (isRegister && password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    let users = [];

    try {
      users = JSON.parse(
        localStorage.getItem("habitUsers") || "[]"
      );

      if (!Array.isArray(users)) {
        users = [];
      }
    } catch (error) {
      console.error("Error reading accounts:", error);
      alert("Unable to read saved accounts.");
      return;
    }

    if (isRegister) {
      const existingUser = users.find(
        user =>
          user.email?.toLowerCase() === cleanEmail
      );

      if (existingUser) {
        alert("Account already exists. Please login.");
        return;
      }

      // Demo-only frontend account record.
      // Never use real passwords with this storage approach.
      const newUser = {
        name: cleanName,
        email: cleanEmail,
        password: password
      };

      users.push(newUser);

      try {
        localStorage.setItem(
          "habitUsers",
          JSON.stringify(users)
        );
      } catch (error) {
        console.error("Error saving account:", error);
        alert("Unable to save account.");
        return;
      }

      loadUserData(newUser);

      alert("Registration successful!");

    } else {
      const existingUser = users.find(
        user =>
          user.email?.toLowerCase() === cleanEmail
      );

      if (!existingUser) {
        alert("Account not found. Please register first.");
        return;
      }

      if (existingUser.password !== password) {
        alert("Incorrect password. Please try again.");
        return;
      }

      loadUserData(existingUser);

      alert("Login successful!");
    }

    // Clear form
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");

    setShowPassword(false);
    setShowConfirmPassword(false);

    navigate("/dashboard", { replace: true });
  }

  function switchMode() {
    setIsRegister(!isRegister);

    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");

    setShowPassword(false);
    setShowConfirmPassword(false);
  }

  const inputClasses =
    "w-full min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--app-bg)] px-4 py-3 text-[var(--text-color)] outline-none transition placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[var(--app-bg)] px-4 py-8 text-[var(--text-color)]">

      <div className="w-full max-w-md space-y-5 rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] p-6 text-[var(--text-color)] shadow-xl sm:p-8">

        <header className="space-y-2 text-center">
          <h1 className="text-2xl font-bold sm:text-3xl">
            Habit Tracker 🎯
          </h1>

          <p className="text-sm text-[var(--text-color)] opacity-75">
            Build better habits, one day at a time.
          </p>
        </header>

        <h2 className="text-center text-xl font-semibold">
          {isRegister ? "Create Account" : "Welcome Back"}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          {isRegister && (
            <input
              className={inputClasses}
              type="text"
              placeholder="Your Name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          )}

          <input
            className={inputClasses}
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          {/* Password */}
          <div className="flex w-full items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--app-bg)] px-2 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20">

            <input
              className="min-w-0 flex-1 bg-transparent px-2 py-3 text-[var(--text-color)] outline-none placeholder:text-gray-400"
              type={showPassword ? "text" : "password"}
              placeholder="Password (minimum 8 characters)"
              value={password}
              onChange={e => setPassword(e.target.value)}
              minLength={8}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="shrink-0 rounded-lg p-2 text-[var(--text-color)] transition hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-indigo-500"
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              <EyeIcon visible={showPassword} />
            </button>

          </div>

          {/* Password strength */}
          {isRegister && password.length > 0 && (
            <p
              className={`text-sm font-medium ${
                strengthColor[passwordStrength.toLowerCase()]
              }`}
            >
              Password Strength: {passwordStrength}
            </p>
          )}

          {/* Confirm password */}
          {isRegister && (
            <div className="flex w-full items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--app-bg)] px-2 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20">

              <input
                className="min-w-0 flex-1 bg-transparent px-2 py-3 text-[var(--text-color)] outline-none placeholder:text-gray-400"
                type={
                  showConfirmPassword ? "text" : "password"
                }
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="shrink-0 rounded-lg p-2 text-[var(--text-color)] transition hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-indigo-500"
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
              >
                <EyeIcon visible={showConfirmPassword} />
              </button>

            </div>
          )}

          <button
            className="w-full rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            type="submit"
          >
            {isRegister ? "Register" : "Login"}
          </button>

        </form>

        <div className="flex flex-wrap items-center justify-center gap-2 text-center text-sm">

          <p>
            {isRegister
              ? "Already have an account?"
              : "New user?"}
          </p>

          <button
            type="button"
            className="font-semibold text-indigo-600 underline underline-offset-4 transition hover:text-indigo-700 dark:text-indigo-400"
            onClick={switchMode}
          >
            {isRegister ? "Login" : "Register"}
          </button>

        </div>

      </div>
    </main>
  );
}

export default Auth;
