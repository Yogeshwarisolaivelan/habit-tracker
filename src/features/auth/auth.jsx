
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { login } from "./authSlice";
import { setHabits } from "../habits/habitsSlice";

import { loadUserHabits } from "../../app/localStorage";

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

  // Password strength indicator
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

  // Load selected user's habits and login
  function loadHabitsForUser(user) {
    const userHabits = loadUserHabits(user.email);

    dispatch(setHabits(userHabits));

    localStorage.setItem(
      "habitCurrentUser",
      JSON.stringify(user)
    );

    dispatch(login(user));
  }

  function handleSubmit(e) {
    e.preventDefault();

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (isRegister && !cleanName) {
      alert("Please enter your name");
      return;
    }

    if (!cleanEmail) {
      alert("Please enter your email");
      return;
    }

    if (password.length < 8) {
      alert("Password must contain at least 8 characters");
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
      console.error("Error reading users:", error);
      alert("Unable to read saved accounts.");
      return;
    }

    if (isRegister) {
      const existingUser = users.find(
        user => user.email === cleanEmail
      );

      if (existingUser) {
        alert("Account already exists. Please login.");
        return;
      }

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
        console.error("Error saving user:", error);
        alert("Unable to save account.");
        return;
      }

      loadHabitsForUser(newUser);

      alert("Registration successful!");

    } else {
      const existingUser = users.find(
        user => user.email === cleanEmail
      );

      if (!existingUser) {
        alert("Account not found. Please register first.");
        return;
      }

      if (existingUser.password !== password) {
        alert("Incorrect password. Please try again.");
        return;
      }

      loadHabitsForUser(existingUser);

      alert("Login successful!");
    }

    // Clear form fields
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);

    navigate("/dashboard");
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

  return (
    <main className="auth-container flex min-h-screen w-full items-center justify-center px-4 py-8">

      <div className="auth-card w-full max-w-md space-y-5 rounded-2xl p-6 shadow-xl sm:p-8">

        {/* Heading */}
        <header className="space-y-2 text-center">
          <h1 className="text-2xl font-bold sm:text-3xl">
            Habit Tracker 🎯
          </h1>

          <p className="text-sm">
            Build better habits, one day at a time.
          </p>
        </header>

        <h2 className="text-center text-xl font-semibold">
          {isRegister ? "Create Account" : "Welcome Back"}
        </h2>

        {/* Authentication Form */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >

          {isRegister && (
            <input
              className="w-full min-w-0 rounded-lg px-4 py-3"
              type="text"
              placeholder="Your Name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          )}

          <input
            className="w-full min-w-0 rounded-lg px-4 py-3"
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          {/* Password */}
          <div className="password-field flex w-full items-center gap-2">

            <input
              className="min-w-0 flex-1 rounded-lg px-4 py-3"
              type={showPassword ? "text" : "password"}
              placeholder="Password (minimum 8 characters)"
              value={password}
              onChange={e => setPassword(e.target.value)}
              minLength={8}
              required
            />

            <button
              className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium"
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>

          </div>

          {/* Password Strength */}
          {isRegister && password.length > 0 && (
            <p
              className={`text-sm font-medium ${
                strengthColor[passwordStrength.toLowerCase()]
              }`}
            >
              Password Strength: {passwordStrength}
            </p>
          )}

          {/* Confirm Password */}
          {isRegister && (
            <div className="password-field flex w-full items-center gap-2">

              <input
                className="min-w-0 flex-1 rounded-lg px-4 py-3"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
              />

              <button
                className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium"
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>

            </div>
          )}

          {/* Submit */}
          <button
            className="w-full rounded-lg px-5 py-3 font-semibold transition hover:opacity-90 active:scale-95"
            type="submit"
          >
            {isRegister ? "Register" : "Login"}
          </button>

        </form>

        {/* Switch Login / Register */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-center text-sm">

          <p>
            {isRegister
              ? "Already have an account?"
              : "New user?"}
          </p>

          <button
            type="button"
            className="switch-btn font-semibold underline underline-offset-4"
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
