
import React, { useState, useEffect } from "react";
import { api } from "../lib/api";
import "./Dashboard.css";

export default function Dashboard() {
  const [user, setUser] = useState({
    name: "User name",
    email: "",
    workspace: "",
  });

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Read saved user from Login / Signup
    const saved = localStorage.getItem("bloomUser");

    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        setUser({
          name:
            parsed.fullName ||
            parsed.name ||
            parsed.email?.split("@")[0] ||
            "User name",
          email: parsed.email || "",
          workspace: parsed.workspace || "",
        });
      } catch (e) {
        console.error("Could not read saved user:", e);
      }
    }

    // Get dashboard information from the backend
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await api("/dashboard", {
          method: "GET",
        });

        setDashboardData(data);
      } catch (err) {
        console.error("Dashboard API error:", err);
        setError(err.message || "Could not load dashboard information.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  // First name only
  const firstName = user.name.split(" ")[0];

  // Capitalize first letter
  const displayName =
    firstName.charAt(0).toUpperCase() + firstName.slice(1);

  // Avatar letter
  const avatarLetter = displayName.charAt(0).toUpperCase();

  // Dashboard statistics from API, with fallback values
  const stats = dashboardData?.stats || dashboardData?.data?.stats || {};

  const reliability = stats.reliabilityRating ?? 100;
  const completion = stats.overallCompletion ?? 0;
  const learningProgress = stats.learningProgress ?? 0;
  const tasksCompleted = stats.tasksCompleted ?? 0;
  const totalTasks = stats.totalTasks ?? 3;
  const reliabilityStars = stats.reliabilityStars ?? "5.0";
  const modulesCompleted = stats.modulesCompleted ?? 0;
  const totalModules = stats.totalModules ?? 3;

  const handleLogout = async () => {
    try {
      // Attempt to sign out from the backend
      await api("/auth/logout", {
        method: "POST",
      });
    } catch (err) {
      console.error("Logout API error:", err);
    } finally {
      localStorage.removeItem("bloomLoggedIn");
      localStorage.removeItem("bloomUser");
      localStorage.removeItem("bloomToken");
      localStorage.removeItem("bloomCycle");
      localStorage.removeItem("bloomCycleStarted");

      window.location.hash = "Login";
    }
  };

  return (
    <div className="dash-page">
      {/* TOP NAVBAR */}
      <header className="dash-header">
        <div className="dash-logo">BloomSpace</div>

        <nav className="dash-nav">
          <a href="#dashboard" className="active">
            Dashboard
          </a>
          <a href="#portfolio">Portfolio</a>
          <a href="#analytics">Analytics</a>
          <a href="#roadmap">Roadmap</a>
          <a href="#certificate">Certificate</a>
          <a href="#resources">Resources</a>
          <a href="#community">Community Hub</a>
          <a href="#messages">Messages</a>
          <a href="#profile">Profile</a>
        </nav>

        <div className="dash-top-right">
          <button
            className="icon-btn"
            onClick={() => (window.location.hash = "notifications")}
          >
            🔔
          </button>

          <button
            className="icon-btn"
            onClick={() => (window.location.hash = "messages")}
          >
            💬
          </button>

          <div className="avatar-circle" title={user.name}>
            {avatarLetter}
          </div>

          <span className="top-percent">
            {completion}% ▾
          </span>

          <button onClick={handleLogout} className="logout-btn">
            Log out
          </button>
        </div>
      </header>

      <div className="dash-dotted-line"></div>

      <main className="dash-main">
        {loading && (
          <p>Loading your dashboard...</p>
        )}

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        {/* WELCOME CARD */}
        <section className="welcome-card">
          <div>
            <p className="welcome-label">WELCOME BACK</p>

            <h1 className="welcome-name">{displayName}</h1>

            <p className="welcome-sub">
              {user.workspace
                ? `Your learning journey in ${user.workspace}, all in one place.`
                : "Your learning journey, all in one place."}
            </p>

            {user.email && (
              <p className="welcome-email">{user.email}</p>
            )}

            <div className="welcome-pills">
              <span>
                Modules {modulesCompleted}/{totalModules}
              </span>

              <span>
                Tasks {tasksCompleted}/{totalTasks}
              </span>

              <span>Pathway 0/5</span>
            </div>
          </div>

          <button
            className="edit-btn"
            onClick={() => (window.location.hash = "profile")}
          >
            Edit profile
          </button>
        </section>

        {/* STATS ROW */}
        <section className="stats-row">
          <div className="stat-big">
            <p className="stat-label">RELIABILITY RATING</p>

            <h2 className="stat-big-num">{reliability}%</h2>

            <p className="stat-big-sub">
              Keep showing up. Every submission counts.
            </p>
          </div>

          <div className="stat-grid">
            <div className="stat-small">
              <p className="stat-label">OVERALL COMPLETION</p>
              <h2>{completion}%</h2>
            </div>

            <div className="stat-small">
              <p className="stat-label">LEARNING PROGRESS</p>
              <h2>{learningProgress}%</h2>
            </div>

            <div className="stat-small">
              <p className="stat-label">TASKS COMPLETED</p>
              <h2>{tasksCompleted}/{totalTasks}</h2>
            </div>

            <div className="stat-small">
              <p className="stat-label">RELIABILITY STARS</p>
              <h2>{reliabilityStars}</h2>
            </div>
          </div>
        </section>

        {/* CHOOSE PATHWAY */}
        <p className="section-title">CHOOSE YOUR PATHWAY</p>

        <section className="pathway-row">
          <div className="pathway-card">
            <p className="pathway-small">
              {modulesCompleted} OF {totalModules} MODULES COMPLETE
            </p>

            <h3>70/30 Workspace Learning</h3>

            <p className="pathway-desc">
              Learn the essentials, then put them to work with guided modules.
            </p>

            <button
              className="pathway-btn"
              onClick={() => (window.location.hash = "workspace")}
            >
              Enter learning workspace →
            </button>
          </div>

          <div className="pathway-card">
            <p className="pathway-small">
              {tasksCompleted} OF {totalTasks} TASKS COMPLETE
            </p>

            <h3>Internship Simulation Track</h3>

            <p className="pathway-desc">
              Practice real-world projects and build evidence of your skills.
            </p>

            <button
              className="pathway-btn"
              onClick={() => (window.location.hash = "internship")}
            >
              Start internship track →
            </button>
          </div>
        </section>

        {/* BOTTOM ROW */}
        <section className="bottom-row">
          <div className="bottom-card">
            <p className="stat-label">
              COMMUNITY HUB · LATEST POST
            </p>

            <p className="bottom-text">
              Connect with your peers and workspace leads.
            </p>

            <button
              className="pathway-btn"
              onClick={() => (window.location.hash = "community")}
            >
              Visit community →
            </button>
          </div>

          <div className="bottom-card">
            <p className="stat-label">DIRECT MESSAGES</p>

            <p className="bottom-text">
              Connect with your peers and workspace leads.
            </p>

            <button
              className="pathway-btn"
              onClick={() => (window.location.hash = "messages")}
            >
              Open messages →
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
