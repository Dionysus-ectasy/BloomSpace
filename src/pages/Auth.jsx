import { useState } from "react";
import Login from "./Login.jsx";
import Signup from "./Signup.jsx";
import "./Auth.css";

export default function Auth({ initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode);
  // Set when someone logs in but still has to verify their email
  const [verifyEmail, setVerifyEmail] = useState("");

  // Login and Signup already save the user and token themselves.
  const goToDashboard = () => {
    window.location.hash = "dashboard";
  };

  return (
    <div className="auth-page">
      <div className="auth-wrap">
        <a className="auth-logo" href="#" style={{ textDecoration: "none", display: "block" }}>
          BloomSpace
        </a>

        {/* AUTH TABS */}
        <div className="auth-tabs">
          <button
            className={mode === "signup" ? "active" : ""}
            onClick={() => {
              setVerifyEmail("");
              setMode("signup");
            }}
          >
            Sign up
          </button>

          <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>
            Log in
          </button>
        </div>

        {mode === "login" ? (
          <Login
            onSwitchToSignup={() => setMode("signup")}
            onLoginSuccess={goToDashboard}
            onNeedVerification={(email) => {
              setVerifyEmail(email);
              setMode("signup");
            }}
          />
        ) : (
          <Signup
            key={verifyEmail || "fresh"}
            resumeEmail={verifyEmail}
            onSwitchToLogin={() => setMode("login")}
            onSignupSuccess={goToDashboard}
          />
        )}
      </div>
    </div>
  );
}
