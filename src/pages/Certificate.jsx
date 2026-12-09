
import React, { useState, useEffect } from "react";
import { api } from "../lib/api";
import "./Certificate.css";

const ALL_TASKS = {
  3: ["Plan a project kickoff", "Coordinate a cross-team handoff", "Review and improve a workflow"],
  6: ["Map stakeholders & goals", "Build a 2-week delivery plan", "Run a full project review"],
  9: ["Shadow a coordinator", "Lead a cross-team project", "Design a new coordination system"],
  12: ["Learn the basics of coordination", "Manage a real team project", "Deliver a capstone & portfolio"],
};

function getCycle() {
  const saved = localStorage.getItem("bloomCycle");
  return saved && ALL_TASKS[Number(saved)] ? Number(saved) : 3;
}

function getUserName() {
  try {
    const u = JSON.parse(localStorage.getItem("bloomUser") || "{}");
    return u.name || u.fullName || u.displayName || "Recipient name";
  } catch (e) {
    return "Recipient name";
  }
}

export default function Certificate() {
  const [cycleMonths, setCycleMonths] = useState(() => getCycle());
  const [completedIds, setCompletedIds] = useState([]);
  const [checkedModules, setCheckedModules] = useState([]);
  const [userName] = useState(() => getUserName());

  // API states
  const [certificateData, setCertificateData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Connect to Intern-Net API
  useEffect(() => {
    async function fetchCertificate() {
      try {
        setLoading(true);
        setError("");

        const data = await api("/certificate");

        setCertificateData(data);

        console.log("Certificate API response:", data);

      } catch (err) {
        console.error("Certificate API error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchCertificate();
  }, []);

  useEffect(() => {
    const load = () => {
      const c = getCycle();
      setCycleMonths(c);

      try {
        setCompletedIds(
          JSON.parse(
            localStorage.getItem(`bloomCompletedTasks_${c}`) || "[]"
          )
        );
      } catch (e) {
        setCompletedIds([]);
      }

      try {
        setCheckedModules(
          JSON.parse(
            localStorage.getItem(`bloomRoadmapModules_${c}`) || "[]"
          )
        );
      } catch (e) {
        setCheckedModules([]);
      }
    };

    load();

    window.addEventListener("hashchange", load);
    window.addEventListener("storage", load);

    return () => {
      window.removeEventListener("hashchange", load);
      window.removeEventListener("storage", load);
    };
  }, []);

  const tasks = ALL_TASKS[cycleMonths];

  const completedCount = tasks.filter((_, i) =>
    completedIds.includes(i + 1)
  ).length;

  // Certificate requirements
  const modulesDone = checkedModules.length === 3;
  const tasksDone = completedCount === 3;
  const reviewDone = completedCount === 3;

  const metCount = [
    modulesDone,
    tasksDone,
    reviewDone,
  ].filter(Boolean).length;

  const percent = Math.round((metCount / 3) * 100);
  const isUnlocked = metCount === 3;

  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const certId = `BLOOM-${cycleMonths}M-${new Date().getFullYear()}-${String(metCount).padStart(4, "0")}`;

  const handleSignOut = () => {
    localStorage.removeItem("bloomUser");
    localStorage.removeItem("bloomCycle");
    localStorage.removeItem("bloomToken");
    window.location.hash = "Login";
  };

  return (
    <div className="cert-page">

      <header className="cert-header">
        <div className="cert-logo">BloomSpace</div>

        <nav className="cert-nav">
          <a href="#dashboard">Dashboard</a>
          <a href="#analytics">Analytics</a>
          <a href="#roadmap">Roadmap</a>
          <a href="#resources">Resources</a>
          <a href="#community">Community Hub</a>
          <a href="#messages">Messages</a>
          <a href="#profile">Profile</a>
          <a href="#portfolio">Portfolio</a>
        </nav>

        <div className="cert-top-right">
          <button
            className="cert-rating-btn"
            onClick={() => (window.location.hash = "rating")}
          >
            ★ Rating
          </button>

          <button
            className="cert-signout-btn"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="cert-dotted"></div>

      <main className="cert-main">

        {/* API STATUS */}

        {loading && (
          <p>Loading certificate information...</p>
        )}

        {error && (
          <p style={{ color: "red" }}>
            API Error: {error}
          </p>
        )}

        {/* TOP CARD */}

        <section className="cert-top-card">

          <div className="cert-top-row">
            <div>
              <p className="cert-kicker">CERTIFICATE PATH</p>

              <h1>Completion certificate</h1>

              <p className="cert-sub">
                Complete the path to unlock your certificate of completion.
              </p>
            </div>

            <button
              className="cert-learn-btn"
              onClick={() => (window.location.hash = "roadmap")}
            >
              Go to learning path →
            </button>
          </div>

          <div className="cert-checks">

            <div className={`cert-check ${modulesDone ? "done" : ""}`}>
              <span>{modulesDone ? "●" : "○"}</span>
              Complete all modules
            </div>

            <div className={`cert-check ${tasksDone ? "done" : ""}`}>
              <span>{tasksDone ? "●" : "○"}</span>
              Complete all tasks
            </div>

            <div className={`cert-check ${reviewDone ? "done" : ""}`}>
              <span>{reviewDone ? "●" : "○"}</span>
              Meet review requirements
            </div>

          </div>

          <div className="cert-progress-row">
            <span>PATH PROGRESS - {metCount}/3 MET</span>
            <span>{percent}%</span>
          </div>

          <div className="cert-progress-bar">
            <div
              className="cert-progress-fill"
              style={{ width: `${percent}%` }}
            ></div>
          </div>

        </section>

        {/* YOUR CERTIFICATE */}

        <section className="cert-bottom-card">

          <div className="cert-bottom-head">
            <h2>Your certificate</h2>

            <span className={`cert-eligible ${isUnlocked ? "yes" : ""}`}>
              {isUnlocked ? "Eligible ✓" : "Not yet eligible"}
            </span>
          </div>

          <div className={`cert-preview ${isUnlocked ? "unlocked" : "locked"}`}>

            <p className="cert-preview-logo">BLOOMSPACE</p>

            <h3>Certificate of Completion</h3>

            <p className="cert-recipient">
              {isUnlocked ? userName : "Recipient name"}
            </p>

            <p className="cert-preview-sub">
              For completing the learning and internship simulation pathway.
            </p>

            <p className="cert-preview-meta">
              {isUnlocked
                ? `Certificate ID: ${certId} • Issue date: ${today}`
                : "Certificate ID · Issue date"}
            </p>

            {isUnlocked && (
              <p className="cert-track">
                Program Coordinator — {cycleMonths}-Month Simulation • 3/3 tasks • 3/3 modules
              </p>
            )}

          </div>

          <div className="cert-bottom-footer">

            <span>GENERATED IN BROWSER</span>

            <button
              className={`cert-lock-btn ${isUnlocked ? "unlocked" : ""}`}
              onClick={() =>
                isUnlocked
                  ? window.print()
                  : (window.location.hash = "trackpage")
              }
            >
              {isUnlocked
                ? "Download / Print Certificate"
                : "Locked until complete"}
            </button>

          </div>

        </section>

      </main>
    </div>
  );
}
