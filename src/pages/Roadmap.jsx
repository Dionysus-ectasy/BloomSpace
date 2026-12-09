
import React, { useState, useEffect } from "react";
import "./Roadmap.css";
import { api } from "../lib/api";

const ALL_TASKS = {
  3: [
    { id: 1, title: "Plan a project kickoff", level: "Foundation tier • 1-2 ★", desc: "Put the fundamentals into action.", month: 1 },
    { id: 2, title: "Coordinate a cross-team handoff", level: "Growth tier • 2-3 ★", desc: "Keep the right people aligned with a clear handover.", month: 2 },
    { id: 3, title: "Review and improve a workflow", level: "Expert tier • 3 ★", desc: "Identify friction and propose a better way of working.", month: 3 },
  ],
  6: [
    { id: 1, title: "Map stakeholders & goals", level: "Foundation tier • 1-2 ★", desc: "Put the fundamentals into action.", month: 1 },
    { id: 2, title: "Build a 2-week delivery plan", level: "Growth tier • 2-3 ★", desc: "Turn goals into tasks, owners, deadlines and one weekly check-in.", month: 3 },
    { id: 3, title: "Run a full project review", level: "Expert tier • 3 ★", desc: "Present what worked, what failed, and your improved workflow.", month: 6 },
  ],
  9: [
    { id: 1, title: "Shadow a coordinator", level: "Foundation tier • 1-2 ★", desc: "Put the fundamentals into action.", month: 1 },
    { id: 2, title: "Lead a cross-team project", level: "Growth tier • 2-3 ★", desc: "Own the plan, unblock the team and keep everyone aligned.", month: 5 },
    { id: 3, title: "Design a new coordination system", level: "Expert tier • 3 ★", desc: "Propose a better system and prove it saves time.", month: 9 },
  ],
  12: [
    { id: 1, title: "Learn the basics of coordination", level: "Foundation tier • 1-2 ★", desc: "Put the fundamentals into action.", month: 1 },
    { id: 2, title: "Manage a real team project", level: "Growth tier • 2-3 ★", desc: "Lead planning, handoffs and weekly reviews for a real project.", month: 6 },
    { id: 3, title: "Deliver a capstone & portfolio", level: "Expert tier • 3 ★", desc: "Deliver a full project, document evidence and present your portfolio.", month: 12 },
  ],
};

const MODULES = [
  { id: "core", title: "Core concepts" },
  { id: "teams", title: "Working with teams" },
  { id: "practice", title: "Putting it into practice" },
];

function getCycle() {
  const saved = localStorage.getItem("bloomCycle");
  return saved && ALL_TASKS[Number(saved)] ? Number(saved) : 3;
}

function getLocalArray(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function Roadmap() {
  const [cycleMonths, setCycleMonths] = useState(() => getCycle());
  const [completedIds, setCompletedIds] = useState([]);
  const [checkedModules, setCheckedModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingModule, setSavingModule] = useState("");
  const [error, setError] = useState("");

  // Load roadmap progress from the backend
  useEffect(() => {
    let isMounted = true;

    const loadRoadmap = async () => {
      const cycle = getCycle();

      setCycleMonths(cycle);

      // Load local progress first
      const localTasks = getLocalArray(`bloomCompletedTasks_${cycle}`);
      const localModules = getLocalArray(`bloomRoadmapModules_${cycle}`);

      setCompletedIds(localTasks);
      setCheckedModules(localModules);
      setLoading(true);
      setError("");

      try {
        const response = await api(
          `/roadmap?cycle=${cycle}`
        );

        const data = response.data || response;

        if (!isMounted) return;

        if (Array.isArray(data.completedTaskIds)) {
          setCompletedIds(data.completedTaskIds);
          localStorage.setItem(
            `bloomCompletedTasks_${cycle}`,
            JSON.stringify(data.completedTaskIds)
          );
        }

        if (Array.isArray(data.completedModules)) {
          setCheckedModules(data.completedModules);
          localStorage.setItem(
            `bloomRoadmapModules_${cycle}`,
            JSON.stringify(data.completedModules)
          );
        }
      } catch (err) {
        if (isMounted) {
          setError("Could not sync roadmap progress. Showing your saved progress.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadRoadmap();

    const handleChange = () => {
      loadRoadmap();
    };

    window.addEventListener("hashchange", handleChange);
    window.addEventListener("storage", handleChange);

    return () => {
      isMounted = false;
      window.removeEventListener("hashchange", handleChange);
      window.removeEventListener("storage", handleChange);
    };
  }, []);

  const tasks = ALL_TASKS[cycleMonths];

  const completedCount = tasks.filter((task) =>
    completedIds.includes(task.id)
  ).length;

  const modulesDone = checkedModules.length;
  const totalChecks = 3;

  const checksDone =
    (modulesDone === 3 ? 1 : 0) +
    (completedCount === 3 ? 1 : 0) +
    (completedCount === 3 && modulesDone === 3 ? 1 : 0);

  const journeyPercent = Math.round(
    ((modulesDone / 3) * 0.4 + (completedCount / 3) * 0.6) * 100
  );

  const currentMonth =
    completedCount === 0
      ? 1
      : tasks.find((task) => !completedIds.includes(task.id))?.month ||
        cycleMonths;

  // Save module progress
  const toggleModule = async (id) => {
    if (savingModule) return;

    const wasCompleted = checkedModules.includes(id);

    const next = wasCompleted
      ? checkedModules.filter((module) => module !== id)
      : [...checkedModules, id];

    setSavingModule(id);
    setError("");

    try {
      await api("/roadmap/modules", {
        method: "POST",
        body: JSON.stringify({
          moduleId: id,
          cycle: cycleMonths,
          completed: !wasCompleted,
        }),
      });

      setCheckedModules(next);

      localStorage.setItem(
        `bloomRoadmapModules_${cycleMonths}`,
        JSON.stringify(next)
      );
    } catch (err) {
      setError("Could not save module progress. Please try again.");
    } finally {
      setSavingModule("");
    }
  };

  // Sign out
  const handleSignOut = async () => {
    try {
      await api("/auth/logout", {
        method: "POST",
      });
    } catch (err) {
      console.error("Logout API error:", err);
    } finally {
      localStorage.removeItem("bloomUser");
      localStorage.removeItem("bloomToken");
      localStorage.removeItem("bloomLoggedIn");
      localStorage.removeItem("bloomCycle");

      window.location.hash = "Login";
    }
  };

  return (
    <div className="roadmap-page">
      <header className="roadmap-header">
        <div className="roadmap-logo">BloomSpace</div>

        <nav className="roadmap-nav">
          <a href="#portfolio">Portfolio</a>
          <a href="#analytics">Analytics</a>
          <a href="#roadmap" className="active">Roadmap</a>
          <a href="#certificate">Certificate</a>
          <a href="#resources">Resources</a>
          <a href="#community">Community Hub</a>
          <a href="#messages">Messages</a>
          <a href="#profile">Profile</a>
        </nav>

        <div className="roadmap-top-right">
          <button
            className="roadmap-rating-btn"
            onClick={() => (window.location.hash = "rating")}
          >
            ★ Rating
          </button>

          <button
            className="roadmap-signout-btn"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="roadmap-dotted"></div>

      <main className="roadmap-main">
        <section className="roadmap-top-card">
          <div className="roadmap-top-row">
            <div>
              <p className="roadmap-kicker">CAREER ROADMAP</p>

              <h1>Foundations to job-ready</h1>

              <p className="roadmap-sub">
                A clear path from the essentials to real-world practice.
              </p>
            </div>

            <button
              className="roadmap-task-btn"
              onClick={() => (window.location.hash = "trackpage")}
            >
              Go to task board →
            </button>
          </div>

          <div className="roadmap-progress-row">
            <span>
              JOURNEY PROGRESS • {checksDone}/{totalChecks} CHECKS
            </span>

            <span>{journeyPercent}%</span>
          </div>

          <div className="roadmap-progress-bar">
            <div
              className="roadmap-progress-fill"
              style={{ width: `${journeyPercent}%` }}
            ></div>
          </div>
        </section>

        {error && (
          <p
            role="alert"
            style={{ color: "#b45309", margin: "15px 0" }}
          >
            {error}
          </p>
        )}

        {loading && <p>Syncing roadmap progress...</p>}

        {/* STAGE 1 */}
        <section className="roadmap-stage">
          <div className="roadmap-stage-head">
            <h2>1 &nbsp;Stage: Foundations</h2>

            <span className="roadmap-stage-pill">
              {modulesDone}/3 modules
            </span>
          </div>

          <p className="roadmap-stage-sub">
            Learn the essentials through three guided modules.
          </p>

          <div className="roadmap-modules">
            {MODULES.map((module) => {
              const done = checkedModules.includes(module.id);

              return (
                <button
                  key={module.id}
                  className={`roadmap-module ${done ? "done" : ""}`}
                  onClick={() => toggleModule(module.id)}
                  disabled={savingModule === module.id}
                >
                  <span className="roadmap-radio">
                    {done ? "●" : "○"}
                  </span>

                  <span>{module.title}</span>

                  {done && (
                    <span className="roadmap-check">✓</span>
                  )}

                  {savingModule === module.id && (
                    <span>Saving...</span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            className="roadmap-link"
            onClick={() => (window.location.hash = "workspace")}
          >
            OPEN LEARNING WORKSPACE →
          </button>
        </section>

        {/* STAGE 2 */}
        <section className="roadmap-stage">
          <div className="roadmap-stage-head">
            <h2>2 &nbsp;Stage: Simulation tiers</h2>

            <span className="roadmap-stage-pill">
              Month {currentMonth} of {cycleMonths}
            </span>
          </div>

          <p className="roadmap-stage-sub">
            Practice at increasing levels of responsibility.
          </p>

          <div className="roadmap-tiers">
            {tasks.map((task) => {
              const isDone = completedIds.includes(task.id);

              const isCurrent =
                !isDone &&
                task.id ===
                  (tasks.find(
                    (item) => !completedIds.includes(item.id)
                  )?.id || 1);

              return (
                <div
                  key={task.id}
                  className={`roadmap-tier ${
                    isDone ? "done" : isCurrent ? "current" : ""
                  }`}
                  onClick={() =>
                    (window.location.hash = `trackpage?task=${task.id}&cycle=${cycleMonths}`)
                  }
                >
                  <div className="roadmap-tier-top">
                    <div>
                      <p className="roadmap-tier-title">
                        {task.level}
                      </p>

                      <p className="roadmap-tier-task">
                        {task.title}
                      </p>

                      <p className="roadmap-tier-desc">
                        {task.desc}
                      </p>
                    </div>

                    <span className="roadmap-tier-status">
                      {isDone ? "1/1 DONE" : "0/1 DONE"}
                    </span>
                  </div>

                  <div className="roadmap-tier-progress">
                    <div
                      className="roadmap-tier-fill"
                      style={{
                        width: isDone ? "100%" : "0%",
                      }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* STAGE 3 */}
        <section className="roadmap-stage">
          <div className="roadmap-stage-head">
            <h2>3 &nbsp;Stage: Job-ready</h2>

            <span className="roadmap-stage-pill">
              {completedCount === 3 && modulesDone === 3
                ? "Ready ✓"
                : "Locked"}
            </span>
          </div>

          <p className="roadmap-stage-sub">
            Turn your work into proof — portfolio + certificate.
          </p>

          <div className="roadmap-job-row">
            <button
              onClick={() => (window.location.hash = "portfolio")}
            >
              View Portfolio →
            </button>

            <button
              onClick={() => (window.location.hash = "certificate")}
            >
              View Certificate →
            </button>

            <button
              className="roadmap-task-btn"
              onClick={() => (window.location.hash = "trackpage")}
            >
              Go to task board →
            </button>
          </div>

          {completedCount < 3 && (
            <p className="roadmap-lock-note">
              Finish all 3 simulation tasks + 3 foundation modules to
              unlock job-ready stage.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
