import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import "./Signup.css";
import "./AuthExtras.css";
import { api } from "../lib/api";
import { saveToken, saveUser } from "../lib/session";
import GoogleButton from "../components/GoogleButton.jsx";
import { GOOGLE_ENABLED } from "../lib/google";

const tracks = [
  { id: "coordinator", title: "Program Coordinator", desc: "Plan, coordinate and deliver." },
  { id: "operations", title: "Product Operations", desc: "Make teams work better." },
  { id: "marketing", title: "Digital Marketing", desc: "Connect brands and audiences." },
  { id: "uiux", title: "UI/UX Design", desc: "Design thoughtful experiences." },
  { id: "data", title: "Data Analytics", desc: "Turn information into insight." },
];

const EMPTY_CODE = ["", "", "", "", "", ""];
const RESEND_SECONDS = 60;

// At least 8 characters, with a letter and a number.
function passwordProblem(pw) {
  if (pw.length < 8) return "Your password must be at least 8 characters.";
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw))
    return "Your password must include at least one letter and one number.";
  return "";
}

// Slides each step in and out
function StepFx({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 22 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -22 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

// 0 to 4, only used to draw the strength bar. The real rule stays in passwordProblem().
function strengthOf(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Za-z]/.test(pw) && /\d/.test(pw)) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (pw.length >= 12 || /[^A-Za-z0-9]/.test(pw)) score++;
  return pw ? Math.max(1, score) : 0;
}
const STRENGTH_LABEL = ["", "Weak", "Okay", "Good", "Strong"];

const STEP_NAMES = ["Details", "Access code", "Workspace"];

export default function Signup({ onSwitchToLogin, onSignupSuccess, resumeEmail = "" }) {
  // resumeEmail: someone who logged in but never verified their email lands on the code step.
  const [step, setStep] = useState(resumeEmail ? 2 : 1);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState(resumeEmail);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [track, setTrack] = useState("coordinator");
  const [agreed, setAgreed] = useState(false);

  const [code, setCode] = useState(EMPTY_CODE);
  const [cooldown, setCooldown] = useState(0);
  const codeRefs = useRef([]);

  const [workspace, setWorkspace] = useState("");
  const [goal, setGoal] = useState("Learn new skills");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [googleHint, setGoogleHint] = useState("");

  const progress = step === 1 ? "33%" : step === 2 ? "66%" : "100%";

  // Resend countdown
  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  // Put the cursor in the first code box when the code step opens
  useEffect(() => {
    if (step === 2) codeRefs.current[0]?.focus();
  }, [step]);

  // Errors appear at the top of the form: bring them into view
  useEffect(() => {
    if (error) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [error]);

  const clearMessages = () => {
    setError("");
    setNotice("");
  };

  // ---------- STEP 1a: sign up with email + password ----------
  const handleStep1 = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!fullName.trim() || !email.trim() || !password || !confirm || !track || !agreed) {
      setError("Please fill all fields and agree to the terms.");
      return;
    }

    const problem = passwordProblem(password);
    if (problem) {
      setError(problem);
      return;
    }

    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }

    setLoading(true);

    try {
      await api("/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          track,
        }),
      });

      setCode(EMPTY_CODE);
      setCooldown(RESEND_SECONDS);
      setStep(2);
    } catch (err) {
      setError(err.message || "Unable to create your account.");
    } finally {
      setLoading(false);
    }
  };

  // ---------- STEP 1b: sign up with Google (no password) ----------
  const handleGoogle = async (credential) => {
    clearMessages();
    setLoading(true);

    try {
      const response = await api("/auth/google", {
        method: "POST",
        body: JSON.stringify({ credential, mode: "signup", track }),
      });

      const data = response.data || response;
      const googleUser = data.user || {};
      const googleEmail = (googleUser.email || data.email || "").toLowerCase();

      // Account already exists and is verified: nothing more to do, sign them in.
      if (data.needsVerification === false) {
        saveToken(data);
        const saved = saveUser(googleUser, { email: googleEmail });
        if (onSignupSuccess) onSignupSuccess(saved);
        else window.location.hash = "dashboard";
        return;
      }

      setFullName(googleUser.fullName || googleUser.name || fullName);
      setEmail(googleEmail);
      setCode(EMPTY_CODE);
      setCooldown(RESEND_SECONDS);
      setStep(2);
    } catch (err) {
      setError(err.message || "Google sign-up failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ---------- STEP 2: the 6-digit code ----------
  const focusBox = (i) => codeRefs.current[i]?.focus();

  const fillFrom = (start, raw) => {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return;

    const next = [...code];
    let i = start;
    for (const d of digits) {
      if (i > 5) break;
      next[i++] = d;
    }
    setCode(next);
    focusBox(Math.min(i, 5));
  };

  const handleCodeChange = (index, value) => {
    if (value === "") {
      const next = [...code];
      next[index] = "";
      setCode(next);
      return;
    }
    fillFrom(index, value);
  };

  const handleCodeKeyDown = (index, e) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      const next = [...code];
      next[index - 1] = "";
      setCode(next);
      focusBox(index - 1);
    } else if (e.key === "ArrowLeft" && index > 0) {
      focusBox(index - 1);
    } else if (e.key === "ArrowRight" && index < 5) {
      focusBox(index + 1);
    }
  };

  const handleCodePaste = (e) => {
    e.preventDefault();
    fillFrom(0, e.clipboardData.getData("text"));
  };

  const handleStep2 = async (e) => {
    e.preventDefault();
    clearMessages();

    const fullCode = code.join("");

    if (fullCode.length !== 6) {
      setError("Please enter the 6-digit code.");
      return;
    }

    setLoading(true);

    try {
      const data = await api("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ email: email.trim().toLowerCase(), code: fullCode }),
      });

      // If the backend returns a token here, the next step (workspace) can use it.
      saveToken(data);
      setStep(3);
    } catch (err) {
      setError(err.message || "Invalid code. Please try again.");
      setCode(EMPTY_CODE);
      focusBox(0);
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (cooldown > 0) return;
    clearMessages();
    setLoading(true);

    try {
      await api("/auth/resend-code", {
        method: "POST",
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      setCode(EMPTY_CODE);
      setCooldown(RESEND_SECONDS);
      setNotice("A new verification code has been sent to your email.");
      focusBox(0);
    } catch (err) {
      setError(err.message || "Unable to resend the code.");
    } finally {
      setLoading(false);
    }
  };

  // ---------- STEP 3: workspace ----------
  const handleStep3 = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!workspace.trim()) {
      setError("Please enter your workspace name.");
      return;
    }

    setLoading(true);

    try {
      const response = await api("/workspaces", {
        method: "POST",
        body: JSON.stringify({ name: workspace.trim(), goal, track }),
      });

      const data = response.data || response;

      const savedUser = saveUser(data.user || {}, {
        fullName: data.user?.fullName || fullName.trim(),
        email: data.user?.email || email.trim().toLowerCase(),
        track: data.user?.track || track,
        trackTitle: data.user?.trackTitle || tracks.find((t) => t.id === track)?.title,
        workspace: data.workspace?.name || data.workspace?.workspaceName || workspace.trim(),
        goal,
      });

      try {
        localStorage.setItem("bloomTrack", track);
      } catch {
        /* ignore */
      }

      saveToken(data);

      if (onSignupSuccess) onSignupSuccess(savedUser);
      else window.location.hash = "dashboard";
    } catch (err) {
      setError(err.message || "Unable to create your workspace.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ol className="stepper" aria-label="Sign up progress">
        {STEP_NAMES.map((label, i) => {
          const n = i + 1;
          const state = step > n ? "done" : step === n ? "current" : "todo";
          return (
            <li key={label} className={`stepper-item ${state}`} aria-current={step === n ? "step" : undefined}>
              <span className="stepper-dot">
                {step > n ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                ) : (
                  n
                )}
              </span>
              <span className="stepper-label">{label}</span>
            </li>
          );
        })}
      </ol>

      {error && (
        <p role="alert" className="auth-msg auth-msg-error">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="auth-msg auth-msg-ok">
          {notice}
        </p>
      )}

      {/* STEP 1 */}
      <AnimatePresence mode="wait" initial={false}>
      {step === 1 && (
        <StepFx key="s1">
          <h1 className="bloom-title">Step into the studio</h1>

          <p className="bloom-subtitle">
            Build real skills. Create work you can be proud of.
          </p>

          <form onSubmit={handleStep1}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="su-name">Full name</label>
                <input
                  id="su-name"
                  type="text"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="su-email">Email</label>
                <input
                  id="su-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="su-pass">Password</label>
                <div className="pass-wrap">
                  <input
                    id="su-pass"
                    type={showPassword ? "text" : "password"}
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="pass-toggle"
                    onClick={() => setShowPassword((s) => !s)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                {password && (
                  <div className={`strength s${strengthOf(password)}`} aria-live="polite">
                    <div className="strength-bar"><i></i><i></i><i></i><i></i></div>
                    <span>{STRENGTH_LABEL[strengthOf(password)]}</span>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="su-confirm">Confirm password</label>
                <input
                  id="su-confirm"
                  type={showPassword ? "text" : "password"}
                  placeholder="Type it again"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            <label className="section-label">Choose your career track</label>

            <div className="track-grid">
              {tracks.map((t) => (
                <div
                  key={t.id}
                  className={`track-card ${track === t.id ? "selected" : ""}`}
                  role="radio"
                  aria-checked={track === t.id}
                  tabIndex={0}
                  onClick={() => setTrack(t.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setTrack(t.id);
                    }
                  }}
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

            <button type="submit" className="continue-btn" disabled={loading}>
              {loading ? "Creating your account…" : "Continue"}
            </button>
          </form>

          {GOOGLE_ENABLED && (
            <>
              <div className="auth-or">
                <span>or</span>
              </div>

              <GoogleButton
                text="signup_with"
                locked={!agreed || loading}
                onLockedClick={() =>
                  !loading && setGoogleHint("Please tick the terms and privacy box above first.")
                }
                onCredential={handleGoogle}
              />

              {googleHint && !agreed && (
                <p role="alert" className="auth-msg auth-msg-error auth-center">
                  {googleHint}
                </p>
              )}
              <p className="auth-hint">
                With Google you don't need a password. We'll still email you a code to verify.
              </p>
            </>
          )}

          <p className="bottom-link">
            Already have an account?{" "}
            <span onClick={onSwitchToLogin} className="link-text">
              Log in
            </span>
          </p>
        </StepFx>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <StepFx key="s2">
          <h1 className="bloom-title">Enter your access code</h1>

          <p className="bloom-subtitle">
            We sent a 6-digit code to <b>{email || "your email"}</b>. Enter it below to verify
            your account. Check your spam folder if you can't see it.
          </p>

          <form onSubmit={handleStep2}>
            <div className="code-boxes" onPaste={handleCodePaste}>
              {code.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => (codeRefs.current[i] = el)}
                  type="text"
                  inputMode="numeric"
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  aria-label={`Digit ${i + 1}`}
                  maxLength={6}
                  value={digit}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => handleCodeChange(i, e.target.value)}
                  onKeyDown={(e) => handleCodeKeyDown(i, e)}
                  className={digit ? "code-input filled" : "code-input"}
                />
              ))}
            </div>

            <p className="resend">
              Didn't get the code?{" "}
              <button
                type="button"
                className="link-btn"
                onClick={handleResendCode}
                disabled={loading || cooldown > 0}
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
              </button>
            </p>

            <div className="btn-row">
              <button
                type="button"
                className="back-btn"
                onClick={() => {
                  clearMessages();
                  setStep(1);
                }}
              >
                Back
              </button>

              <button type="submit" className="continue-btn flex-1" disabled={loading}>
                {loading ? "Verifying…" : "Verify"}
              </button>
            </div>
          </form>
        </StepFx>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <StepFx key="s3">
          <h1 className="bloom-title">Create your workspace</h1>

          <p className="bloom-subtitle">
            This is where your projects, tasks and team will live.
          </p>

          <form onSubmit={handleStep3}>
            <div className="form-group full">
              <label htmlFor="su-workspace">Workspace name</label>
              <input
                id="su-workspace"
                type="text"
                placeholder="e.g. Alex Workspace"
                value={workspace}
                onChange={(e) => setWorkspace(e.target.value)}
                required
              />
            </div>

            <label className="section-label">What's your main goal?</label>

            <div className="goal-list">
              {["Learn new skills", "Build a portfolio", "Get a job / Internship", "Manage a team"].map(
                (g) => (
                  <div
                    key={g}
                    className={`goal-card ${goal === g ? "selected" : ""}`}
                    role="radio"
                    aria-checked={goal === g}
                    tabIndex={0}
                    onClick={() => setGoal(g)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setGoal(g);
                      }
                    }}
                  >
                    <span>{g}</span>
                    <span className="radio-dot">{goal === g ? "●" : "○"}</span>
                  </div>
                )
              )}
            </div>

            <div className="summary-box">
              <p><b>Name:</b> {fullName}</p>
              <p><b>Email:</b> {email}</p>
              <p><b>Track:</b> {tracks.find((t) => t.id === track)?.title}</p>
            </div>

            <div className="btn-row">
              <button
                type="button"
                className="back-btn"
                onClick={() => {
                  clearMessages();
                  setStep(2);
                }}
              >
                Back
              </button>

              <button type="submit" className="continue-btn flex-1" disabled={loading}>
                {loading ? "Creating your workspace…" : "Enter studio"}
              </button>
            </div>
          </form>
        </StepFx>
      )}
      </AnimatePresence>
    </>
  );
}
