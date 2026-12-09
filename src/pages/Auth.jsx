
import React, { useState } from "react";
import Login from "./Login.jsx";
import Signup from "./Signup.jsx";
import "./Auth.css";

export default function Auth({ initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode);

  const handleLoginSuccess = (data) => {
    console.log("Login successful:", data);

    // Save user information returned by the API
    if (data.user) {
      localStorage.setItem("bloomUser", JSON.stringify(data.user));
    }

    if (data.token) {
      localStorage.setItem("bloomToken", data.token);
    }

    window.location.hash = "dashboard";
  };

  const handleSignupSuccess = (data) => {
    console.log("Signup successful:", data);

    if (data.user) {
      localStorage.setItem("bloomUser", JSON.stringify(data.user));
    }

    if (data.token) {
      localStorage.setItem("bloomToken", data.token);
    }

    window.location.hash = "dashboard";
  };

  return (
    <div className="auth-page">
      <div className="auth-wrap">

        <div className="auth-logo">
          BloomSpace
        </div>

        {/* AUTH TABS */}
        <div className="auth-tabs">

          <button
            className={mode === "signup" ? "active" : ""}
            onClick={() => setMode("signup")}
          >
            Sign up
          </button>

          <button
            className={mode === "login" ? "active" : ""}
            onClick={() => setMode("login")}
          >
            Log in
          </button>

        </div>

        {/* LOGIN AND SIGNUP */}

        {mode === "login" ? (
          <Login
            onSwitchToSignup={() => setMode("signup")}
            onLoginSuccess={handleLoginSuccess}
          />
        ) : (
          <Signup
            onSwitchToLogin={() => setMode("login")}
            onSignupSuccess={handleSignupSuccess}
          />
        )}

      </div>
    </div>
  );
}
