
import React, { useState, useEffect, useCallback } from "react";
import { api } from "../lib/api";
import "./LearningWorkspace.css";

const MODULES = [
  {
    id: 1,
    tab: "1 · Module Intro",
    sidebarTitle: "Getting started",
    sidebarSub: "Make a strong start with the core ideas.",
    lessons: [
      "Welcome to the workspace",
      "Your role and responsibilities",
      "From learning to practice",
    ],
    contentTitle: "The foundations of coordination",
    coreStory:
      "Great coordination brings people, plans and priorities together. Start by understanding the outcome, then turn it into a clear path forward.",
    notes: [
      "Define the goal and the people involved.",
      "Break the work into clear, achievable steps.",
      "Keep communication visible and consistent.",
    ],
    practice:
      "Prepare a short project brief: the goal, key milestones, owners and a simple communication rhythm.",
  },
  {
    id: 2,
    tab: "2 · Module 2",
    sidebarTitle: "Planning & People",
    sidebarSub: "Plan work people can actually follow.",
    lessons: [
      "Planning the week",
      "Assigning owners",
      "Managing dependencies",
    ],
    contentTitle: "Planning work that gets done",
    coreStory:
      "A good plan is simple, visible and owned. If nobody knows who does what by when, the plan is just a wish.",
    notes: [
      "List every task, owner and deadline in one place.",
      "Spot blockers early and unblock fast.",
      "Review progress every week, not at the end.",
    ],
    practice:
      "Create a 1-week plan for a small event: tasks, owners, deadlines and one check-in.",
  },
  {
    id: 3,
    tab: "3 · Module 3",
    sidebarTitle: "Delivery & Follow-up",
    sidebarSub: "Finish strong and prove it worked.",
    lessons: [
      "Running the day",
      "Tracking progress",
      "Closing & reporting",
    ],
    contentTitle: "Deliver, track and close well",
    coreStory:
      "Delivery is not just doing tasks. It is keeping everyone aligned until the outcome is real and documented.",
    notes: [
      "Confirm done means tested, shared and accepted.",
      "Update status in one place everyone can see.",
      "Close with lessons, evidence and next steps.",
    ],
    practice:
      "Write a 1-page close-out: what was done, what changed, evidence and what you would do better.",
  },
];

export default function LearningWorkspace() {
  const [user, setUser] = useState({
    name: "User",
    trackTitle: "Program Coordinator",
  });

  const [activeModule, setActiveModule] = useState(1);
  const [activeLesson, setActiveLesson] = useState(0);
  const [completed, setCompleted] = useState([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load user and completed modules
  const loadWorkspace = useCallback(async () => {
    const saved = localStorage.getItem("bloomUser");

    if (saved) {
      try {
        const p = JSON.parse(saved);

        setUser({
          name: p.fullName || p.name || "User",
          trackTitle: p.trackTitle || "Program Coordinator",
        });
      } catch (err) {
        console.error("Could not read saved user:", err);
      }
    }

    setLoading(true);
    setError("");

    try {
      const response = await api("/learning");

      const data = response.data || response;

      if (Array.isArray(data.completedModules)) {
        setCompleted(data.completedModules);

        localStorage.setItem(
          "bloomCompletedModules",
          JSON.stringify(data.completedModules)
        );

        localStorage.setItem(
          "bloomProgress",
          String(
            Math.round((data.completedModules.length / 3) * 100)
          )
        );
      }
    } catch (err) {
      console.error("Could not load learning progress:", err);

      // Use saved progress if the API is unavailable
      try {
        const savedCompleted = JSON.parse(
          localStorage.getItem("bloomCompletedModules") || "[]"
        );

        setCompleted(savedCompleted);
      } catch {
        setCompleted([]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const module = MODULES.find((m) => m.id === activeModule);

  const progress = Math.round((completed.length / 3) * 100);

  // Mark module complete and save to backend
  const markComplete = async () => {
    if (completed.includes(activeModule)) {
      window.location.hash = "internship";
      return;
    }

    setSaving(true);
    setError("");

    const next = [...completed, activeModule];

    try {
      await api("/learning/modules/complete", {
        method: "POST",
        body: JSON.stringify({
          moduleId: activeModule,
        }),
      });

      setCompleted(next);

      localStorage.setItem(
        "bloomCompletedModules",
        JSON.stringify(next)
      );

      localStorage.setItem(
        "bloomProgress",
        String(Math.round((next.length / 3) * 100))
      );

      // Go to Internship after successful completion
      window.location.hash = "internship";
    } catch (err) {
      setError(
        err.message || "Could not save your module progress."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ws-page">
      {/* Top bar */}
      <header className="ws-header">
        <div className="ws-logo">BloomSpace</div>

        <nav className="ws-nav">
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
      </header>

      <div className="ws-dotted"></div>

      <main className="ws-main">
        {/* Title card */}
        <section className="ws-title-card">
          <div>
            <p className="ws-kicker">
              70/30 WORKSPACE LEARNING
            </p>

            <h1>Your learning workspace</h1>

            <p className="ws-sub">
              {user.trackTitle} · Build confidence through hands-on practice.
            </p>

            <div className="ws-progress-row">
              <span>
                LEARNING PROGRESS · {completed.length} OF 3
              </span>

              <span>{progress}%</span>
            </div>

            <div className="ws-progress-bar">
              <div
                className="ws-progress-fill"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          <button
            className="ws-switch"
            onClick={() => (window.location.hash = "internship")}
          >
            Switch to internship →
          </button>
        </section>

        {loading && <p>Loading your learning progress...</p>}

        {error && (
          <p role="alert" style={{ color: "red" }}>
            {error}
          </p>
        )}

        {/* Module tabs */}
        <div className="ws-tabs">
          {MODULES.map((m) => (
            <button
              key={m.id}
              className={
                activeModule === m.id
                  ? "ws-tab active"
                  : "ws-tab"
              }
              onClick={() => {
                setActiveModule(m.id);
                setActiveLesson(0);
              }}
            >
              {completed.includes(m.id) ? "✓ " : ""}
              {m.tab}
            </button>
          ))}
        </div>

        <div className="ws-content-row">
          {/* LEFT SIDE */}
          <aside className="ws-left">
            <p className="ws-left-kicker">
              ALL · IN PROGRESS
            </p>

            <h3>{module.sidebarTitle}</h3>

            <p className="ws-left-sub">
              {module.sidebarSub}
            </p>

            {module.lessons.map((lesson, i) => (
              <button
                key={lesson}
                className={
                  activeLesson === i
                    ? "ws-lesson active"
                    : "ws-lesson"
                }
                onClick={() => setActiveLesson(i)}
              >
                {lesson}
              </button>
            ))}

            <p
              className="ws-left-kicker"
              style={{ marginTop: 18 }}
            >
              ALL CHECKS
            </p>

            <button
              className="ws-status-btn"
              onClick={() => (window.location.hash = "analytics")}
            >
              Status overview →
            </button>
          </aside>

          {/* RIGHT SIDE */}
          <section className="ws-right">
            <p className="ws-right-kicker">
              0{module.id} · MODULE INTRODUCTION
            </p>

            <h2>{module.contentTitle}</h2>

            <div className="ws-core-box">
              <p className="ws-core-label">
                CORE STORY
              </p>

              <p className="ws-core-text">
                {module.coreStory}
              </p>
            </div>

            <p className="ws-section-label">
              CORE IDEAS / QUICK NOTES
            </p>

            {module.notes.map((note) => (
              <div key={note} className="ws-note">
                {note}
              </div>
            ))}

            <p className="ws-section-label">
              WHAT THIS LOOKS LIKE IN PRACTICE
            </p>

            <p className="ws-practice">
              {module.practice}
            </p>

            <p className="ws-current-lesson">
              Currently viewing:{" "}
              <b>{module.lessons[activeLesson]}</b>
            </p>

            <button
              className={
                completed.includes(activeModule)
                  ? "ws-complete-btn done"
                  : "ws-complete-btn"
              }
              onClick={markComplete}
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : completed.includes(activeModule)
                ? "✓ Module completed - Go to Internship →"
                : "✓ Mark module complete"}
            </button>
          </section>
        </div>
      </main>
    </div>
  );
}
