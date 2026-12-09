
import React, { useState, useEffect } from "react";
import { api } from "../lib/api";
import "./Internship.css";

export default function Internship() {
  const [user, setUser] = useState({
    name: "User",
    trackTitle: "Program Coordinator",
  });

  const [selectedCycle, setSelectedCycle] = useState(null);
  const [started, setStarted] = useState(false);
  const [tasksReviewed, setTasksReviewed] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Load saved user
    const saved = localStorage.getItem("bloomUser");

    if (saved) {
      try {
        const p = JSON.parse(saved);

        setUser({
          name: p.fullName || p.name || "User",
          trackTitle: p.trackTitle || "Program Coordinator",
        });
      } catch (e) {
        console.error("Could not load user:", e);
      }
    }

    // Load saved internship cycle
    const savedCycle = localStorage.getItem("bloomCycle");

    if (savedCycle) {
      setSelectedCycle(Number(savedCycle));
      setStarted(true);
    }

    // Load internship progress from backend
    const fetchInternship = async () => {
      try {
        const response = await api("/internship", {
          method: "GET",
        });

        const data = response.data || response;

        if (data.cycle) {
          setSelectedCycle(Number(data.cycle));
          setStarted(true);

          localStorage.setItem(
            "bloomCycle",
            String(data.cycle)
          );

          localStorage.setItem(
            "bloomCycleStarted",
            "true"
          );
        }

        if (typeof data.tasksReviewed === "number") {
          setTasksReviewed(data.tasksReviewed);
        }
      } catch (err) {
        console.error("Internship loading error:", err);
      }
    };

    fetchInternship();
  }, []);

  // Start internship cycle
  const handleStartCycle = async (months) => {
    if (loading) return;

    // Do not allow changing a cycle that has already started
    if (started) {
      alert("Your internship timeline is already locked.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await api("/internship/cycle", {
        method: "POST",
        body: JSON.stringify({
          durationMonths: months,
        }),
      });

      setSelectedCycle(months);
      setStarted(true);

      localStorage.setItem("bloomCycle", String(months));
      localStorage.setItem("bloomCycleStarted", "true");

      window.location.hash = `internship-cycle?cycle=${months}`;
    } catch (err) {
      console.error("Cycle start error:", err);

      setError(
        err.message || "Could not start your internship cycle."
      );
    } finally {
      setLoading(false);
    }
  };

  // Sign out
  const handleSignOut = async () => {
    try {
      await api("/auth/logout", {
        method: "POST",
      });
    } catch (err) {
      console.error("Sign out error:", err);
    } finally {
      localStorage.removeItem("bloomUser");
      localStorage.removeItem("bloomToken");
      localStorage.removeItem("bloomCycle");
      localStorage.removeItem("bloomCycleStarted");
      localStorage.removeItem("bloomLoggedIn");

      window.location.hash = "Login";
    }
  };

  const progress = Math.round((tasksReviewed / 3) * 100);

  return (
    <div className="intern-page">
      {/* TOP BAR */}
      <header className="intern-header">
        <div className="intern-logo">BloomSpace</div>

        <nav className="intern-nav">
          <a href="#dashboard">Dashboard</a>
          <a href="#portfolio">Portfolio</a>
          <a href="#analytics">Analytics</a>
          <a href="#roadmap">Roadmap</a>
          <a href="#certificate">Certificate</a>
          <a href="#resources">Resources</a>
          <a href="#community">Community Hub</a>
          <a href="#messages">Messages</a>
          <a href="#profile">Profile</a>
        </nav>

        <div className="intern-top-right">
          <button
            className="rating-btn"
            onClick={() => (window.location.hash = "rating")}
          >
            ★ Rating
          </button>

          <button
            className="signout-btn"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="intern-dotted"></div>

      <main className="intern-main">
        {/* TITLE CARD */}
        <section className="intern-title-card">
          <div className="intern-title-left">
            <p className="intern-kicker">
              INTERNSHIP SIMULATION TRACK
            </p>

            <h1>{user.trackTitle}</h1>

            <p className="intern-sub">
              {user.trackTitle} · Build confidence through hands-on practice.
            </p>

            <div className="intern-progress-row">
              <span>
                TASKS REVIEWED · {tasksReviewed} OF 3
              </span>

              <span>{progress}%</span>
            </div>

            <div className="intern-progress-bar">
              <div
                className="intern-progress-fill"
                style={{ width: `${progress}%` }}
              ></div>
            </div>

            {started && (
              <p className="intern-started">
                ✓ Your {selectedCycle}-month cycle has started!
                Timeline is now locked.
              </p>
            )}
          </div>

          <button
            className="back-btn"
            onClick={() => (window.location.hash = "workspace")}
          >
            ← Back to learning
          </button>
        </section>

        {/* STEP 1 */}
        <section className="intern-step-card">
          <p className="step-label">
            STEP 1 · CHOOSE DURATION
          </p>

          <h2>Lock in a cycle before you start</h2>

          <p className="step-sub">
            Choose a timeline that works for you. Your cycle begins when you start.
          </p>

          {error && (
            <p style={{ color: "red" }}>
              {error}
            </p>
          )}

          <div className="cycle-row">
            {[3, 6, 9, 12].map((months) => (
              <div
                key={months}
                className={
                  selectedCycle === months
                    ? "cycle-card selected"
                    : "cycle-card"
                }
                onClick={() => handleStartCycle(months)}
              >
                <div className="cycle-top">
                  <span className="cycle-num">
                    {months}
                  </span>

                  <span className="cycle-months">
                    MONTHS
                  </span>
                </div>

                <div className="cycle-stars">
                  ★★★★★
                </div>

                <p className="cycle-desc">
                  A flexible pace for guided practice.
                </p>

                <button
                  className="cycle-btn"
                  disabled={loading || started}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStartCycle(months);
                  }}
                >
                  {loading && selectedCycle === months
                    ? "Starting..."
                    : selectedCycle === months && started
                    ? "✓ Cycle started"
                    : started
                    ? "Timeline locked"
                    : "Start cycle"}
                </button>
              </div>
            ))}
          </div>

          <p className="cycle-note">
            NOTE: TIMELINE LOCKS WHEN YOU START
          </p>
        </section>
      </main>
    </div>
  );
}
