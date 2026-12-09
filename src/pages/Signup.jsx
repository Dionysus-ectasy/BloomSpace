
import React, { useState } from "react";
import "./Signup.css";
import { api } from "../lib/api";

const tracks = [
  {
    id: "coordinator",
    title: "Program Coordinator",
    desc: "Plan, coordinate and deliver.",
  },
  {
    id: "operations",
    title: "Product Operations",
    desc: "Make teams work better.",
  },
  {
    id: "marketing",
    title: "Digital Marketing",
    desc: "Connect brands and audiences.",
  },
  {
    id: "uiux",
    title: "UI/UX Design",
    desc: "Design thoughtful experiences.",
  },
  {
    id: "data",
    title: "Data Analytics",
    desc: "Turn information into insight.",
  },
];

export default function Signup({ onSwitchToLogin, onSignupSuccess }) {
  const [step, setStep] = useState(1);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [track, setTrack] = useState("coordinator");
  const [agreed, setAgreed] = useState(false);

  const [code, setCode] = useState(["", "", "", "", "", ""]);

  const [workspace, setWorkspace] = useState("");
  const [goal, setGoal] = useState("Learn new skills");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const progress =
    step === 1 ? "33%" : step === 2 ? "66%" : "100%";

  // STEP 1: REGISTER ACCOUNT
  const handleStep1 = async (e) => {
    e.preventDefault();
    setError("");

    if (!fullName.trim() || !email.trim() || !track || !agreed) {
      setError("Please fill all fields and agree to the terms.");
      return;
    }

    setLoading(true);

    try {
      await api("/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          track,
        }),
      });

      setStep(2);
    } catch (err) {
      console.error("Signup error:", err);
      setError(err.message || "Unable to create your account.");
    } finally {
      setLoading(false);
    }
  };

  // ACCESS CODE INPUT
  const handleCodeChange = (index, value) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    if (value && index < 5) {
      document.getElementById(`code-${index + 1}`)?.focus();
    }
  };

  // STEP 2: VERIFY EMAIL
  const handleStep2 = async (e) => {
    e.preventDefault();
    setError("");

    const fullCode = code.join("");

    if (fullCode.length !== 6) {
      setError("Please enter the 6-digit access code.");
      return;
    }

    setLoading(true);

    try {
      await api("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code: fullCode,
        }),
      });

      setStep(3);
    } catch (err) {
      console.error("Verification error:", err);
      setError(err.message || "Invalid access code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // RESEND ACCESS CODE
  const handleResendCode = async () => {
    setError("");
    setLoading(true);

    try {
      await api("/auth/resend-code", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
        }),
      });

      setCode(["", "", "", "", "", ""]);
      setError("A new verification code has been requested.");
    } catch (err) {
      console.error("Resend error:", err);
      setError(err.message || "Unable to resend the code.");
    } finally {
      setLoading(false);
    }
  };

  // STEP 3: CREATE WORKSPACE
  const handleStep3 = async (e) => {
    e.preventDefault();
    setError("");

    if (!workspace.trim()) {
      setError("Please enter your workspace name.");
      return;
    }

    setLoading(true);

    try {
      const response = await api("/workspaces", {
        method: "POST",
        body: JSON.stringify({
          name: workspace.trim(),
          goal,
          track,
        }),
      });

      const data = response.data || response;

      const savedUser = {
        ...(data.user || {}),
        fullName: data.user?.fullName || fullName.trim(),
        email: data.user?.email || email.trim().toLowerCase(),
        track: data.user?.track || track,
        trackTitle:
          data.user?.trackTitle ||
          tracks.find((t) => t.id === track)?.title,
        workspace:
          data.workspace?.name ||
          data.workspace?.workspaceName ||
          workspace.trim(),
        goal,
      };

      localStorage.setItem("bloomUser", JSON.stringify(savedUser));
      localStorage.setItem("bloomTrack", track);
      localStorage.setItem("bloomLoggedIn", "true");

      const token = data.token || data.accessToken;

      if (token) {
        localStorage.setItem("bloomToken", token);
      }

      if (onSignupSuccess) {
        onSignupSuccess(savedUser);
      } else {
        window.location.hash = "dashboard";
      }
    } catch (err) {
      console.error("Workspace error:", err);
      setError(err.message || "Unable to create your workspace.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bloom-steps">
        <span className={step >= 1 ? "step active" : "step"}>
          1 &nbsp; Details
        </span>

        <span className={step >= 2 ? "step active" : "step"}>
          2 &nbsp; Access code
        </span>

        <span className={step >= 3 ? "step active" : "step"}>
          3 &nbsp; Workspace
        </span>

        <span className="percent">{progress}</span>
      </div>

      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: progress }}
        ></div>
      </div>

      {error && (
        <p
          role="alert"
          style={{
            color: error.startsWith("A new") ? "green" : "#dc2626",
            margin: "12px 0",
          }}
        >
          {error}
        </p>
      )}

      {/* STEP 1 */}
      {step === 1 && (
        <>
          <h1 className="bloom-title">Step into the studio</h1>

          <p className="bloom-subtitle">
            Build real skills. Create work you can be proud of.
          </p>

          <form onSubmit={handleStep1}>
            <div className="form-row">
              <div className="form-group">
                <label>FULL NAME</label>
                <input
                  type="text"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>EMAIL</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <label className="section-label">
              CAREER TRACK (SELECT ONE)
            </label>

            <div className="track-grid">
              {tracks.map((t) => (
                <div
                  key={t.id}
                  className={`track-card ${
                    track === t.id ? "selected" : ""
                  }`}
                  onClick={() => setTrack(t.id)}
                >
                  <h3>{t.title}</h3>
                  <p>{t.desc}</p>
                </div>
              ))}
            </div>

            <div className="terms-row">
              <input
                type="checkbox"
                id="agree-terms"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="terms-checkbox"
              />

              <label htmlFor="agree-terms" className="terms-text">
                I agree to the{" "}
                <a href="#prosper" target="_blank" rel="noreferrer">
                  terms and condition
                </a>{" "}
                and to the{" "}
                <a href="#privacy" target="_blank" rel="noreferrer">
                  Data privacy policy
                </a>
              </label>
            </div>

            <button
              type="submit"
              className="continue-btn"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Continue →"}
            </button>
          </form>

          <p className="bottom-link">
            Already have an account?{" "}
            <span onClick={onSwitchToLogin} className="link-text">
              Log in
            </span>
          </p>
        </>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <>
          <h1 className="bloom-title">Enter your access code</h1>

          <p className="bloom-subtitle">
            We sent a 6-digit code to <b>{email || "your email"}</b>.
            Enter it below to verify your account.
          </p>

          <form onSubmit={handleStep2}>
            <div className="code-boxes">
              {code.map((digit, i) => (
                <input
                  key={i}
                  id={`code-${i}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleCodeChange(i, e.target.value)}
                  className="code-input"
                  required
                />
              ))}
            </div>

            <p className="resend">
              Didn't get the code?{" "}
              <button
                type="button"
                className="link-btn"
                onClick={handleResendCode}
                disabled={loading}
              >
                Resend code
              </button>
            </p>

            <div className="btn-row">
              <button
                type="button"
                className="back-btn"
                onClick={() => {
                  setError("");
                  setStep(1);
                }}
              >
                ← Back
              </button>

              <button
                type="submit"
                className="continue-btn flex-1"
                disabled={loading}
              >
                {loading ? "Verifying..." : "Verify →"}
              </button>
            </div>
          </form>
        </>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <>
          <h1 className="bloom-title">Create your workspace</h1>

          <p className="bloom-subtitle">
            This is where your projects, tasks and team will live.
          </p>

          <form onSubmit={handleStep3}>
            <div className="form-group full">
              <label>WORKSPACE NAME</label>
              <input
                type="text"
                placeholder="e.g. Alex Workspace"
                value={workspace}
                onChange={(e) => setWorkspace(e.target.value)}
                required
              />
            </div>

            <label className="section-label">
              WHAT'S YOUR MAIN GOAL?
            </label>

            <div className="goal-list">
              {[
                "Learn new skills",
                "Build a portfolio",
                "Get a job / Internship",
                "Manage a team",
              ].map((g) => (
                <div
                  key={g}
                  className={`goal-card ${
                    goal === g ? "selected" : ""
                  }`}
                  onClick={() => setGoal(g)}
                >
                  <span>{g}</span>
                  <span className="radio-dot">
                    {goal === g ? "●" : "○"}
                  </span>
                </div>
              ))}
            </div>

            <div className="summary-box">
              <p><b>Name:</b> {fullName}</p>
              <p><b>Email:</b> {email}</p>
              <p>
                <b>Track:</b>{" "}
                {tracks.find((t) => t.id === track)?.title}
              </p>
            </div>

            <div className="btn-row">
              <button
                type="button"
                className="back-btn"
                onClick={() => {
                  setError("");
                  setStep(2);
                }}
              >
                ← Back
              </button>

              <button
                type="submit"
                className="continue-btn flex-1"
                disabled={loading}
              >
                {loading ? "Creating workspace..." : "Enter Studio →"}
              </button>
            </div>
          </form>
        </>
      )}
    </>
  );
}
