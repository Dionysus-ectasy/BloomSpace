
import React, { useState } from "react";
import { api } from "../lib/api";
import "./Login.css";

export default function Login({ onSwitchToSignup, onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password || !inviteCode.trim()) {
      setError("Please fill all fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password,
          inviteCode: inviteCode.trim(),
        }),
      });

      const loggedInUser = data.user || {};

      const nameFromEmail = email.split("@")[0];

      const cleanName =
        loggedInUser.fullName ||
        loggedInUser.name ||
        nameFromEmail.replace(/[^a-zA-Z0-9]+/g, " ").trim() ||
        "User";

      const userData = {
        ...loggedInUser,
        fullName: cleanName,
        name: cleanName,
        email: loggedInUser.email || email.trim(),
        trackTitle: loggedInUser.trackTitle || "Program Coordinator",
      };

      // Save user information
      localStorage.setItem("bloomUser", JSON.stringify(userData));
      localStorage.setItem("bloomLoggedIn", "true");

      // Save authentication token
      const token = data.token || data.accessToken;

      if (token) {
        localStorage.setItem("bloomToken", token);
      }

      // Redirect to dashboard
      if (onLoginSuccess) {
        onLoginSuccess(userData);
      } else {
        window.location.hash = "dashboard";
      }

    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Login failed. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-card">
      <h2 className="login-title">Welcome back</h2>

      <p className="login-sub">
        Your next step starts here. Sign in to your workspace.
      </p>

      {error && (
        <p role="alert" style={{ color: "red", marginBottom: "12px" }}>
          {error}
        </p>
      )}

      <form
        onSubmit={handleLogin}
        className="login-form"
        autoComplete="off"
      >
        <label className="login-label">EMAIL OR USERNAME</label>

        <input
          className="login-input"
          type="text"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email or username"
          autoComplete="username"
          required
        />

        <label className="login-label">PASSWORD</label>

        <div className="login-pass-wrap">
          <input
            className="login-input"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          <button
            type="button"
            className="login-show"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <label className="login-label">INVITE CODE</label>

        <input
          className="login-input"
          type="text"
          value={inviteCode}
          onChange={(e) => setInviteCode(e.target.value)}
          placeholder="Enter your invite code"
          required
        />

        <button
          type="submit"
          className="login-btn"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Log in →"}
        </button>
      </form>

      <p className="login-switch">
        No account yet?{" "}
        <button type="button" onClick={onSwitchToSignup}>
          Sign up
        </button>
      </p>
    </div>
  );
}
