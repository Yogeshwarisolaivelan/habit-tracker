import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { login, logout } from "./authSlice";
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

  // Load selected user's habits and login
  function loadHabitsForUser(user) {
    const userHabits = loadUserHabits(user.email);

    // Load habits into Redux
    dispatch(setHabits(userHabits));

    // Save login session
    localStorage.setItem(
      "habitCurrentUser",
      JSON.stringify(user)
    );

    // Update authentication state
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

    // Confirm password validation
    if (isRegister && password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    // Get registered users safely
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

    // Navigate to dashboard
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
    <div className="auth-container">
      <div className="auth-card">

        <h1>Habit Tracker 🎯</h1>

        <p>Build better habits, one day at a time.</p>

        <h2>
          {isRegister ? "Create Account" : "Welcome Back"}
        </h2>

        <form onSubmit={handleSubmit}>

          {isRegister && (
            <input
              type="text"
              placeholder="Your Name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <div className="password-field">
            <input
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
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {isRegister && password.length > 0 && (
            <p className={`password-strength ${passwordStrength.toLowerCase()}`}>
              Password Strength: {passwordStrength}
            </p>
          )}

          {isRegister && (
            <div className="password-field">
              <input
                type={showConfirmPassword ? "text" : "password"}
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
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
          )}

          <button type="submit">
            {isRegister ? "Register" : "Login"}
          </button>

        </form>

        <p>
          {isRegister
            ? "Already have an account?"
            : "New user?"}

          <button
            type="button"
            className="switch-btn"
            onClick={switchMode}
          >
            {isRegister ? "Login" : "Register"}
          </button>
        </p>

      </div>
    </div>
  );
}

export default Auth;