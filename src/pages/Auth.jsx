import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Login from "./Login.jsx";
import Signup from "./Signup.jsx";
import AuthAside from "../components/AuthAside.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";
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
      <AuthAside />

      <main className="auth-main">
        <div className="auth-top">
          <a className="auth-logo" href="#">
            <i aria-hidden="true"></i>
            BloomSpace
          </a>
          <ThemeToggle />
        </div>

        <div className={mode === "signup" ? "auth-wrap wide" : "auth-wrap"}>
          {/* AUTH TABS */}
          <div className="auth-tabs" role="tablist">
            {[
              ["signup", "Sign up"],
              ["login", "Log in"],
            ].map(([id, label]) => (
              <button
                key={id}
                role="tab"
                aria-selected={mode === id}
                className={mode === id ? "active" : ""}
                onClick={() => {
                  if (id === "signup") setVerifyEmail("");
                  setMode(id);
                }}
              >
                {mode === id && <motion.span layoutId="auth-tab-pill" className="tab-pill" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                <span className="tab-label">{label}</span>
              </button>
            ))}
          </div>

          <div className="auth-card">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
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
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
