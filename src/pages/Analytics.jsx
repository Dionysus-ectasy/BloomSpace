
import React, { useState, useEffect } from "react";
import { api } from "../lib/api";
import "./Analytics.css";

const ALL_TASKS = {
  3: [
    { id: 1, title: "Plan a project kickoff", level: "1★ Beginner", window: "3 days", desc: "Turn a brief into a clear plan, milestones and responsibilities.", month: 1 },
    { id: 2, title: "Coordinate a cross-team handoff", level: "2★ Intermediate", window: "5 days", desc: "Keep the right people aligned with a clear handover.", month: 2 },
    { id: 3, title: "Review and improve a workflow", level: "3★ Expert", window: "2 days", desc: "Identify friction and propose a better way of working.", month: 3 },
  ],
  6: [
    { id: 1, title: "Map stakeholders & goals", level: "1★ Beginner", window: "4 days", desc: "List everyone involved, what they need, and what success looks like.", month: 1 },
    { id: 2, title: "Build a 2-week delivery plan", level: "2★ Intermediate", window: "7 days", desc: "Turn goals into tasks, owners, deadlines and one weekly check-in.", month: 3 },
    { id: 3, title: "Run a full project review", level: "3★ Expert", window: "5 days", desc: "Present what worked, what failed, and your improved workflow.", month: 6 },
  ],
  9: [
    { id: 1, title: "Shadow a coordinator", level: "1★ Beginner", window: "7 days", desc: "Observe how meetings, plans and follow-ups are really run.", month: 1 },
    { id: 2, title: "Lead a cross-team project", level: "2★ Intermediate", window: "10 days", desc: "Own the plan, unblock the team and keep everyone aligned.", month: 5 },
    { id: 3, title: "Design a new coordination system", level: "3★ Expert", window: "7 days", desc: "Propose a better system and prove it saves time.", month: 9 },
  ],
  12: [
    { id: 1, title: "Learn the basics of coordination", level: "1★ Beginner", window: "14 days", desc: "Learn goals, stakeholders, plans and clear communication.", month: 1 },
    { id: 2, title: "Manage a real team project", level: "2★ Intermediate", window: "14 days", desc: "Lead planning, handoffs and weekly reviews for a real project.", month: 6 },
    { id: 3, title: "Deliver a capstone & portfolio", level: "3★ Expert", window: "14 days", desc: "Deliver a full project, document evidence and present your portfolio.", month: 12 },
  ],
};

function getCycle() {
  const saved = localStorage.getItem("bloomCycle");
  return saved && ALL_TASKS[Number(saved)] ? Number(saved) : 3;
}

export default function Analytics() {
  const [cycleMonths, setCycleMonths] = useState(() => getCycle());
  const [completedIds, setCompletedIds] = useState([]);
  const [acceptedIds, setAcceptedIds] = useState([]);

  // API states
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Consume Intern-Net Analytics API
  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);
        setError("");

        const data = await api("/analytics");

        setAnalyticsData(data);

        console.log("Analytics API response:", data);

      } catch (err) {
        console.error("Analytics API error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, []);

  useEffect(() => {
    const load = () => {
      const c = getCycle();
      setCycleMonths(c);

      try {
        setCompletedIds(
          JSON.parse(localStorage.getItem(`bloomCompletedTasks_${c}`) || "[]")
        );
      } catch (e) {
        setCompletedIds([]);
      }

      try {
        setAcceptedIds(
          JSON.parse(localStorage.getItem(`bloomAcceptedTasks_${c}`) || "[]")
        );
      } catch (e) {
        setAcceptedIds([]);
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

  const completedCount = tasks.filter((t) =>
    completedIds.includes(t.id)
  ).length;

  const overall = Math.round((completedCount / 3) * 100);
  const avgReview = completedCount === 0 ? "—" : "4.8 ★";
  const reliability = 100;

  const currentTask =
    tasks.find((t) => !completedIds.includes(t.id)) || tasks[0];

  const currentProgress = completedIds.includes(currentTask.id) ? 100 : 0;

  const reviewScores = [
    { label: "Clarity", score: 4.8 },
    { label: "Planning", score: 4.7 },
    { label: "Communication", score: 4.9 },
    { label: "Delivery", score: 4.6 },
  ];

  const getStage = (task, index) => {
    if (completedIds.includes(task.id)) return "Completed";

    if (index === 0) return "In progress";

    if (
      completedIds.includes(tasks[index - 1].id) ||
      acceptedIds.includes(task.id)
    ) {
      return "In progress";
    }

    return "Not started";
  };

  const handleSignOut = () => {
    localStorage.removeItem("bloomUser");
    localStorage.removeItem("bloomCycle");
    window.location.hash = "Login";
  };

  return (
    <div className="analytics-page">

      <header className="analytics-header">
        <div className="analytics-logo">BloomSpace</div>

        <nav className="analytics-nav">
          <a href="#portfolio">Portfolio</a>
          <a href="#analytics" className="active">Analytics</a>
          <a href="#roadmap">Roadmap</a>
          <a href="#certificate">Certificate</a>
          <a href="#resources">Resources</a>
          <a href="#community">Community Hub</a>
          <a href="#messages">Messages</a>
          <a href="#profile">Profile</a>
        </nav>

        <div className="analytics-top-right">
          <button
            className="analytics-rating-btn"
            onClick={() => (window.location.hash = "rating")}
          >
            ★ Rating
          </button>

          <button
            className="analytics-signout-btn"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="analytics-dotted"></div>

      <main className="analytics-main">

        {/* API STATUS */}

        {loading && (
          <p>Loading analytics from server...</p>
        )}

        {error && (
          <p style={{ color: "red" }}>
            API Error: {error}
          </p>
        )}

        {/* TOP CARD */}

        <section className="analytics-top-card">
          <p className="analytics-kicker">TASK ANALYTICS</p>

          <h1>Your progress, at a glance</h1>

          <p className="analytics-sub">
            Understand how your work, reviews and reliability come together.
          </p>

          <div className="analytics-stats">

            <div className="analytics-stat">
              <p className="analytics-stat-label">
                OVERALL COMPLETION
              </p>
              <p className="analytics-stat-value">{overall}%</p>
            </div>

            <div className="analytics-stat">
              <p className="analytics-stat-label">
                TASKS COMPLETED
              </p>
              <p className="analytics-stat-value">{completedCount}/3</p>
            </div>

            <div className="analytics-stat">
              <p className="analytics-stat-label">
                AVERAGE REVIEW
              </p>
              <p className="analytics-stat-value">{avgReview}</p>
            </div>

            <div className="analytics-stat">
              <p className="analytics-stat-label">
                RELIABILITY
              </p>
              <p className="analytics-stat-value purple">
                {reliability}%
              </p>
            </div>

          </div>
        </section>

        {/* MIDDLE ROW */}

        <div className="analytics-row">

          <section className="analytics-card">
            <p className="analytics-card-title">
              REVIEW SCORES BY CRITERION
            </p>

            {completedCount === 0 ? (
              <div className="analytics-empty">
                <p>Your first review will appear here.</p>
                <span>
                  Complete a reviewed task to unlock insights.
                </span>
              </div>
            ) : (
              <div className="analytics-bars">
                {reviewScores.map((r) => (
                  <div key={r.label} className="analytics-bar-row">
                    <span>{r.label}</span>

                    <div className="analytics-bar">
                      <div
                        className="analytics-bar-fill"
                        style={{
                          width: `${(r.score / 5) * 100}%`,
                        }}
                      ></div>
                    </div>

                    <b>{r.score.toFixed(1)}</b>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="analytics-card">
            <p className="analytics-card-title">
              RELIABILITY OVER TIME
            </p>

            {completedCount === 0 ? (
              <div className="analytics-empty">
                <p>Your reliability history will appear here.</p>
                <span>
                  Complete a reviewed task to unlock insights.
                </span>
              </div>
            ) : (
              <div className="analytics-bars">
                {tasks
                  .filter((t) => completedIds.includes(t.id))
                  .map((t) => (
                    <div key={t.id} className="analytics-bar-row">
                      <span>Task {t.id}</span>

                      <div className="analytics-bar">
                        <div
                          className="analytics-bar-fill green"
                          style={{ width: "100%" }}
                        ></div>
                      </div>

                      <b>100%</b>
                    </div>
                  ))}

                <p className="analytics-note">
                  You submitted all tasks on time. Keep it up.
                </p>
              </div>
            )}
          </section>

        </div>

        {/* BOTTOM ROW */}

        <div className="analytics-row">

          <section className="analytics-card">
            <p className="analytics-card-title">
              TIME SPENT ON TASKS
            </p>

            <div className="analytics-time-top">
              <p>{currentTask.title}</p>
              <span>TIME LEFT</span>
            </div>

            <div className="analytics-time-row">
              <span>{currentProgress}%</span>

              <div className="analytics-bar">
                <div
                  className="analytics-bar-fill"
                  style={{ width: `${currentProgress}%` }}
                ></div>
              </div>
            </div>

            <p className="analytics-time-left">
              {completedIds.includes(currentTask.id)
                ? "Completed ✓"
                : `${currentTask.window} remaining — Accept to start timer`}
            </p>

            <button
              className="analytics-time-btn"
              onClick={() =>
                (window.location.hash = `trackpage?task=${currentTask.id}&cycle=${cycleMonths}`)
              }
            >
              {completedIds.includes(currentTask.id)
                ? "View next task →"
                : "Open current task →"}
            </button>
          </section>

          <section className="analytics-card">
            <p className="analytics-card-title">
              PER-TASK STAGES
            </p>

            <div className="analytics-stages">
              {tasks.map((task, index) => {
                const stage = getStage(task, index);

                return (
                  <div key={task.id} className="analytics-stage-row">
                    <span>Task {task.id}</span>

                    <span
                      className={
                        stage === "Completed"
                          ? "stage green"
                          : stage === "In progress"
                          ? "stage purple"
                          : "stage gray"
                      }
                    >
                      {stage}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

        </div>

      </main>
    </div>
  );
}
