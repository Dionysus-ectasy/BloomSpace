
import React, { useState, useEffect, useCallback } from "react";
import { api } from "../lib/api";
import "./Internshipcycle.css";

const CYCLES = {
  3: {
    timelineSub: "Your first step: practice the fundamentals.",
    verification: "Verification next month",
    tasks: [
      { id: 1, title: "Plan a project kickoff", level: "1★ Beginner", window: "3 days", desc: "Turn a brief into a clear plan, milestones and responsibilities.", month: 1 },
      { id: 2, title: "Coordinate a cross-team handoff", level: "2★ Intermediate", window: "5 days", desc: "Keep the right people aligned with a clear handover.", month: 2 },
      { id: 3, title: "Review and improve a workflow", level: "3★ Expert", window: "2 days", desc: "Identify friction and propose a better way of working.", month: 3 },
    ],
  },
  6: {
    timelineSub: "Slow and steady: master planning before you lead delivery.",
    verification: "Verification in Month 3",
    tasks: [
      { id: 1, title: "Map stakeholders & goals", level: "1★ Beginner", window: "4 days", desc: "List everyone involved, what they need, and what success looks like.", month: 1 },
      { id: 2, title: "Build a 2-week delivery plan", level: "2★ Intermediate", window: "7 days", desc: "Turn goals into tasks, owners, deadlines and one weekly check-in.", month: 3 },
      { id: 3, title: "Run a full project review", level: "3★ Expert", window: "5 days", desc: "Present what worked, what failed, and your improved workflow.", month: 6 },
    ],
  },
  9: {
    timelineSub: "Deep practice: from coordinator to trusted project lead.",
    verification: "Verification in Month 5",
    tasks: [
      { id: 1, title: "Shadow a coordinator", level: "1★ Beginner", window: "7 days", desc: "Observe how meetings, plans and follow-ups are really run.", month: 1 },
      { id: 2, title: "Lead a cross-team project", level: "2★ Intermediate", window: "10 days", desc: "Own the plan, unblock the team and keep everyone aligned.", month: 5 },
      { id: 3, title: "Design a new coordination system", level: "3★ Expert", window: "7 days", desc: "Propose a better system and prove it saves time.", month: 9 },
    ],
  },
  12: {
    timelineSub: "Full year journey: grow from beginner to portfolio-ready.",
    verification: "Verification in Month 6",
    tasks: [
      { id: 1, title: "Learn the basics of coordination", level: "1★ Beginner", window: "14 days", desc: "Learn goals, stakeholders, plans and clear communication.", month: 1 },
      { id: 2, title: "Manage a real team project", level: "2★ Intermediate", window: "14 days", desc: "Lead planning, handoffs and weekly reviews for a real project.", month: 6 },
      { id: 3, title: "Deliver a capstone & portfolio", level: "3★ Expert", window: "14 days", desc: "Deliver a full project, document evidence and present your portfolio.", month: 12 },
    ],
  },
};

function getCycleFromHash() {
  const match = window.location.hash.match(/cycle=(\d+)/);

  if (match && CYCLES[Number(match[1])]) {
    return Number(match[1]);
  }

  const saved = localStorage.getItem("bloomCycle");

  if (saved && CYCLES[Number(saved)]) {
    return Number(saved);
  }

  return 3;
}

function loadSaved(months) {
  try {
    return {
      accepted: JSON.parse(
        localStorage.getItem(`bloomAcceptedTasks_${months}`) || "[]"
      ),
      completed: JSON.parse(
        localStorage.getItem(`bloomCompletedTasks_${months}`) || "[]"
      ),
      currentMonth: Number(
        localStorage.getItem(`bloomCurrentMonth_${months}`) || 1
      ),
    };
  } catch {
    return {
      accepted: [],
      completed: [],
      currentMonth: 1,
    };
  }
}

export default function InternshipCycle() {
  const [user, setUser] = useState({
    trackTitle: "Program Coordinator",
  });

  const [cycleMonths, setCycleMonths] = useState(() => getCycleFromHash());

  const [currentMonth, setCurrentMonth] = useState(
    () => loadSaved(getCycleFromHash()).currentMonth
  );

  const [acceptedTasks, setAcceptedTasks] = useState(
    () => loadSaved(getCycleFromHash()).accepted
  );

  const [completedTasks, setCompletedTasks] = useState(
    () => loadSaved(getCycleFromHash()).completed
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Save task progress locally
  const saveProgress = (months, accepted, completed, month) => {
    localStorage.setItem(
      `bloomAcceptedTasks_${months}`,
      JSON.stringify(accepted)
    );

    localStorage.setItem(
      `bloomCompletedTasks_${months}`,
      JSON.stringify(completed)
    );

    localStorage.setItem(
      `bloomCurrentMonth_${months}`,
      String(month)
    );
  };

  // Load internship progress from the backend
  const loadInternship = useCallback(async (months) => {
    setLoading(true);
    setError("");

    try {
      const response = await api("/internship");

      const data = response.data || response;

      if (data.trackTitle) {
        setUser({
          trackTitle: data.trackTitle,
        });
      }

      // Use backend progress when these fields are returned
      if (Array.isArray(data.acceptedTasks)) {
        setAcceptedTasks(data.acceptedTasks);
        localStorage.setItem(
          `bloomAcceptedTasks_${months}`,
          JSON.stringify(data.acceptedTasks)
        );
      }

      if (Array.isArray(data.completedTasks)) {
        setCompletedTasks(data.completedTasks);
        localStorage.setItem(
          `bloomCompletedTasks_${months}`,
          JSON.stringify(data.completedTasks)
        );
      }

      if (data.currentMonth) {
        setCurrentMonth(Number(data.currentMonth));
        localStorage.setItem(
          `bloomCurrentMonth_${months}`,
          String(data.currentMonth)
        );
      }
    } catch (err) {
      console.error("Could not load internship progress:", err);

      // Keep locally saved progress if the API is unavailable
      const saved = loadSaved(months);

      setAcceptedTasks(saved.accepted);
      setCompletedTasks(saved.completed);
      setCurrentMonth(saved.currentMonth);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const savedUser = localStorage.getItem("bloomUser");

    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);

        setUser({
          trackTitle: parsed.trackTitle || "Program Coordinator",
        });
      } catch (err) {
        console.error("Could not read saved user:", err);
      }
    }

    loadInternship(cycleMonths);

    const onHashChange = () => {
      const newCycle = getCycleFromHash();

      setCycleMonths(newCycle);

      const saved = loadSaved(newCycle);

      setAcceptedTasks(saved.accepted);
      setCompletedTasks(saved.completed);
      setCurrentMonth(saved.currentMonth);

      loadInternship(newCycle);
    };

    window.addEventListener("hashchange", onHashChange);

    return () => {
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [cycleMonths, loadInternship]);

  const cycle = CYCLES[cycleMonths];

  const tasksReviewed = completedTasks.length;
  const progress = Math.round((tasksReviewed / 3) * 100);

  const cyclePosition = Math.min(
    100,
    Math.round((currentMonth / cycleMonths) * 100)
  );

  // Switch internship cycle
  const switchCycle = (months) => {
    localStorage.setItem("bloomCycle", String(months));

    window.location.hash = `internship-cycle?cycle=${months}`;
  };

  // Accept a task and send it to the backend
  const handleAccept = async (taskId) => {
    if (acceptedTasks.includes(taskId)) {
      window.location.hash = `trackpage?task=${taskId}&cycle=${cycleMonths}`;
      return;
    }

    setError("");

    try {
      await api(`/internship/tasks/${taskId}/accept`, {
        method: "POST",
        body: JSON.stringify({
          taskId,
          cycle: cycleMonths,
        }),
      });

      const next = [...acceptedTasks, taskId];

      setAcceptedTasks(next);

      saveProgress(
        cycleMonths,
        next,
        completedTasks,
        currentMonth
      );

      window.location.hash = `trackpage?task=${taskId}&cycle=${cycleMonths}`;
    } catch (err) {
      setError(err.message || "Could not accept this task.");
    }
  };

  // Continue an accepted task
  const handleContinue = (taskId) => {
    window.location.hash = `trackpage?task=${taskId}&cycle=${cycleMonths}`;
  };

  // Reset the internship cycle
  const handleReset = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset your internship cycle?"
    );

    if (!confirmed) return;

    setError("");

    try {
      await api("/internship/reset", {
        method: "POST",
        body: JSON.stringify({
          cycle: cycleMonths,
        }),
      });

      setAcceptedTasks([]);
      setCompletedTasks([]);
      setCurrentMonth(1);

      localStorage.removeItem(
        `bloomAcceptedTasks_${cycleMonths}`
      );

      localStorage.removeItem(
        `bloomCompletedTasks_${cycleMonths}`
      );

      localStorage.setItem(
        `bloomCurrentMonth_${cycleMonths}`,
        "1"
      );
    } catch (err) {
      setError(err.message || "Could not reset your cycle.");
    }
  };

  // Sign out
  const handleSignOut = async () => {
    try {
      await api("/auth/logout", {
        method: "POST",
      });
    } catch (err) {
      console.error("Sign out request failed:", err);
    }

    localStorage.removeItem("bloomUser");
    localStorage.removeItem("bloomToken");
    localStorage.removeItem("bloomCycle");
    localStorage.removeItem("bloomCycleStarted");
    localStorage.removeItem("bloomLoggedIn");

    window.location.hash = "Login";
  };

  return (
    <div className="cycles-page">
      <header className="cycles-header">
        <div className="cycles-logo">BloomSpace</div>

        <nav className="cycles-nav">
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

        <div className="cycles-top-right">
          <button
            className="cycles-rating-btn"
            onClick={() => (window.location.hash = "rating")}
          >
            ★ Rating
          </button>

          <button
            className="cycles-signout-btn"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="cycles-dotted"></div>

      <main className="cycles-main">
        {error && (
          <p role="alert" style={{ color: "red", marginBottom: "15px" }}>
            {error}
          </p>
        )}

        {loading && (
          <p style={{ marginBottom: "15px" }}>
            Loading your internship progress...
          </p>
        )}

        <section className="cycles-title-card">
          <div>
            <p className="cycles-kicker">
              INTERNSHIP SIMULATION TRACK
            </p>

            <h1>{user.trackTitle}</h1>

            <p className="cycles-sub">
              {user.trackTitle} · Build confidence through hands-on practice.
            </p>

            <div className="cycles-progress-row">
              <span>
                TASKS REVIEWED · {tasksReviewed} OF 3 · MONTH{" "}
                {currentMonth} OF {cycleMonths}
              </span>

              <span>{progress}%</span>
            </div>

            <div className="cycles-progress-bar">
              <div
                className="cycles-progress-fill"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          <button
            className="back-btn"
            onClick={() => (window.location.hash = "internship")}
          >
            ← Back to learning
          </button>
        </section>

        <div className="cycles-switcher">
          {[3, 6, 9, 12].map((months) => (
            <button
              key={months}
              className={
                cycleMonths === months
                  ? "cycles-chip active"
                  : "cycles-chip"
              }
              onClick={() => switchCycle(months)}
            >
              {months} Months
            </button>
          ))}
        </div>

        <section className="cycles-timeline-card">
          <div className="cycles-timeline-top">
            <div>
              <p className="cycles-timeline-kicker">
                INTERNSHIP TIMELINE
              </p>

              <h2>
                Month {currentMonth} of {cycleMonths} · Level ★★★★★
              </h2>
            </div>

            <div className="cycles-timeline-actions">
              <button className="cycles-verify-btn">
                {cycle.verification}
              </button>

              <button
                className="cycles-reset-btn"
                onClick={handleReset}
              >
                Reset cycle
              </button>
            </div>
          </div>

          <p className="cycles-timeline-sub">
            {cycle.timelineSub}
          </p>

          <p className="cycles-label">CYCLE POSITION</p>

          <div className="cycles-pos-row">
            <span>{cyclePosition}%</span>

            <div className="cycles-pos-bar">
              <div
                className="cycles-pos-fill"
                style={{ width: `${cyclePosition}%` }}
              ></div>
            </div>
          </div>

          <div className="cycles-pos-labels">
            <span>MONTH 1 · ★</span>
            <span>FINAL MONTH · ★★★★★</span>
          </div>
        </section>

        <div className="cycles-tasks-col">
          {cycle.tasks.map((task, index) => {
            const isLocked =
              index > 0 &&
              !completedTasks.includes(cycle.tasks[index - 1].id);

            const isAccepted = acceptedTasks.includes(task.id);
            const isCompleted = completedTasks.includes(task.id);

            return (
              <div
                key={task.id}
                className={
                  isLocked
                    ? "cycles-task-card locked"
                    : "cycles-task-card"
                }
              >
                <div className="cycles-task-header">
                  <div className="cycles-task-pills">
                    <span className="cycles-task-pill">
                      Task {task.id}
                    </span>

                    <span className="cycles-task-pill">
                      {task.level}
                    </span>

                    <span className="cycles-task-pill">
                      Window: {task.window}
                    </span>
                  </div>

                  <span className="cycles-task-pill">
                    Window starts on accept
                  </span>
                </div>

                <div className="cycles-task-body">
                  <div>
                    <h3>{task.title}</h3>

                    <p className="cycles-task-desc">
                      {task.desc}
                    </p>
                  </div>

                  {isLocked ? (
                    <button
                      className="cycles-task-btn locked-btn"
                      disabled
                    >
                      Locked until Month {task.month}
                    </button>
                  ) : isCompleted ? (
                    <button
                      className="cycles-task-btn done-btn"
                      disabled
                    >
                      ✓ Task completed
                    </button>
                  ) : isAccepted ? (
                    <button
                      className="cycles-task-btn start-btn"
                      onClick={() => handleContinue(task.id)}
                    >
                      Continue task →
                    </button>
                  ) : (
                    <button
                      className="cycles-task-btn"
                      onClick={() => handleAccept(task.id)}
                    >
                      Accept & start task
                    </button>
                  )}
                </div>

                <div className="cycles-task-progress-bar">
                  <div
                    className="cycles-task-progress-fill"
                    style={{
                      width: isCompleted ? "100%" : "0%",
                    }}
                  ></div>
                </div>

                <span className="cycles-task-percent">
                  {isCompleted ? "100%" : "0%"}
                </span>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
