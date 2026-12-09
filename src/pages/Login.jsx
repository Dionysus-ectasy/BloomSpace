import { useState } from "react";
import { api } from "../lib/api";
import { saveToken, saveUser } from "../lib/session";
import GoogleButton from "../components/GoogleButton.jsx";
import { GOOGLE_ENABLED } from "../lib/google";
import "./Login.css";
import "./AuthExtras.css";

export default function Login({ onSwitchToSignup, onLoginSuccess, onNeedVerification }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Shared by password login and Google login
  const finishLogin = (data, typedEmail = "") => {
    const loggedInUser = data.user || {};
    const userEmail = loggedInUser.email || typedEmail;
    const nameFromEmail = (userEmail || "").split("@")[0];

    const cleanName =
      loggedInUser.fullName ||
      loggedInUser.name ||
      nameFromEmail.replace(/[^a-zA-Z0-9]+/g, " ").trim() ||
      "User";

    const userData = saveUser(loggedInUser, {
      fullName: cleanName,
      name: cleanName,
      email: userEmail,
      trackTitle: loggedInUser.trackTitle || "Program Coordinator",
    });

    saveToken(data);

    if (onLoginSuccess) onLoginSuccess(userData);
    else window.location.hash = "dashboard";
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password || !inviteCode.trim()) {
      setError("Please fill all fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password,
          inviteCode: inviteCode.trim(),
        }),
      });

      finishLogin(response.data || response, email.trim());
    } catch (err) {
      setError(err.message || "Login failed. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async (credential) => {
    setLoading(true);
    setError("");

    try {
      const response = await api("/auth/google", {
        method: "POST",
        body: JSON.stringify({ credential, mode: "login" }),
      });

      const data = response.data || response;

      // Account exists but the email was never verified: go to the code step.
      if (data.needsVerification) {
        const pendingEmail = data.user?.email || data.email || "";
        if (onNeedVerification && pendingEmail) {
          onNeedVerification(pendingEmail);
          return;
        }
        setError("Please verify your email first. Check your inbox for the code.");
        return;
      }

      finishLogin(data);
    } catch (err) {
      setError(err.message || "Google sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-card">
      <h2 className="login-title">Welcome back</h2>

      <p className="login-sub">Your next step starts here. Sign in to your workspace.</p>

      {error && (
        <p role="alert" className="auth-msg auth-msg-error">
          {error}
        </p>
      )}

      <form onSubmit={handleLogin} className="login-form" autoComplete="off">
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

        <button type="submit" className="login-btn" disabled={loading}>
          {loading ? "Signing in..." : "Log in →"}
        </button>
      </form>

      {GOOGLE_ENABLED && (
        <>
          <div className="auth-or">
            <span>or</span>
          </div>

          <GoogleButton text="signin_with" locked={loading} onCredential={handleGoogle} />
        </>
      )}

      <p className="login-switch">
        No account yet?{" "}
        <button type="button" onClick={onSwitchToSignup}>
          Sign up
        </button>
      </p>
    </div>
  );
}
