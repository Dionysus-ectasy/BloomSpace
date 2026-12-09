
import React, { useState, useEffect } from "react";
import "./TrackPage.css";
import { api } from "../lib/api";

const ALL_TASKS = {
  3: [
    { id: 1, title: "Plan a project kickoff", level: "1★ Beginner", window: "3 days", desc: "Create a clear starting point for your project team.", month: 1 },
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

function getTaskFromHash() {
  const hash = window.location.hash;
  const taskMatch = hash.match(/task=(\d+)/);
  const cycleMatch = hash.match(/cycle=(\d+)/);

  const taskId = taskMatch ? Number(taskMatch[1]) : 1;

  const cycle =
    cycleMatch && ALL_TASKS[Number(cycleMatch[1])]
      ? Number(cycleMatch[1])
      : 3;

  const found =
    ALL_TASKS[cycle].find((t) => t.id === taskId) ||
    ALL_TASKS[cycle][0];

  return { ...found, cycle };
}

function parseWindowToSeconds(windowStr) {
  const match = windowStr.match(/(\d+)/);
  const days = match ? Number(match[1]) : 3;

  return days * 24 * 60 * 60;
}

function formatTime(totalSeconds) {
  const s = Math.max(0, totalSeconds);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;

  const pad = (n) => String(n).padStart(2, "0");

  return `${d}d ${pad(h)}:${pad(m)}:${pad(sec)}`;
}

export default function TrackPage() {
  const [task, setTask] = useState(() => getTaskFromHash());

  const totalSeconds = parseWindowToSeconds(task.window);

  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [isPaused, setIsPaused] = useState(false);
  const [checked, setChecked] = useState([false, false, false]);
  const [link, setLink] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Load task information from backend
  useEffect(() => {
    let isMounted = true;

    const loadTask = async () => {
      const selectedTask = getTaskFromHash();

      setTask(selectedTask);
      setSecondsLeft(
        parseWindowToSeconds(selectedTask.window)
      );

      setChecked([false, false, false]);
      setLink("");
      setError("");
      setLoading(true);

      try {
        const response = await api(
          `/internship/tasks/${selectedTask.id}?cycle=${selectedTask.cycle}`
        );

        const data = response.data || response;
        const serverTask = data.task || data;

        if (!isMounted) return;

        // Use backend task information when available
        setTask((previous) => ({
          ...previous,
          ...serverTask,
          cycle: selectedTask.cycle,
        }));

        // Restore previously saved deliverables
        if (Array.isArray(serverTask.deliverables)) {
          const savedChecks = [false, false, false];
          let savedLink = "";

          serverTask.deliverables.forEach((item, index) => {
            if (index < 3) {
              savedChecks[index] = Boolean(item.completed);
            }

            if (item.link) {
              savedLink = item.link;
            }
          });

          setChecked(savedChecks);
          setLink(savedLink);
        }

        if (serverTask.link) {
          setLink(serverTask.link);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            "Could not load task details from the server. Showing the available task information."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadTask();

    return () => {
      isMounted = false;
    };
  }, []);

  // Task countdown timer
  useEffect(() => {
    if (isPaused || secondsLeft <= 0) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused, secondsLeft]);

  // Checklist
  const toggleCheck = (index) => {
    const next = [...checked];
    next[index] = !next[index];
    setChecked(next);
  };

  const doneCount = checked.filter(Boolean).length;
  const progress = Math.round((doneCount / 3) * 100);

  const canSubmit = doneCount === 3 && secondsLeft > 0;

  // Submit task for backend review
  const handleSubmitForReview = async () => {
    if (doneCount !== 3) {
      alert("Complete all 3 deliverables before you submit.");
      return;
    }

    if (secondsLeft <= 0) {
      alert("Your task time has expired. Reset the timer before submitting.");
      return;
    }

    if (!link.trim()) {
      alert("Please provide your project link.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const payload = {
        cycle: task.cycle,
        month: task.month,
        deliverables: [
          {
            title: "Project kickoff brief",
            completed: checked[0],
          },
          {
            title: "Milestone and responsibility plan",
            completed: checked[1],
          },
          {
            title: "Deliverable 3",
            completed: checked[2],
            link: link.trim(),
          },
        ],
        link: link.trim(),
      };

      await api(`/internship/tasks/${task.id}/submit`, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      // Save completed task locally after successful API submission
      const key = `bloomCompletedTasks_${task.cycle}`;

      let saved = [];

      try {
        saved = JSON.parse(localStorage.getItem(key) || "[]");

        if (!Array.isArray(saved)) {
          saved = [];
        }
      } catch {
        saved = [];
      }

      if (!saved.includes(task.id)) {
        localStorage.setItem(
          key,
          JSON.stringify([...saved, task.id])
        );
      }

      const tasks = ALL_TASKS[task.cycle];
      const idx = tasks.findIndex((t) => t.id === task.id);
      const nextTask = tasks[idx + 1];

      if (nextTask) {
        localStorage.setItem(
          `bloomCurrentMonth_${task.cycle}`,
          String(nextTask.month)
        );
      } else {
        localStorage.setItem(
          `bloomCurrentMonth_${task.cycle}`,
          String(task.cycle)
        );
      }

      alert("Your task has been submitted successfully for review.");

      window.location.hash = `internship-cycle?cycle=${task.cycle}`;
    } catch (err) {
      setError(
        err.message || "Unable to submit your task. Please try again."
      );
    } finally {
      setSubmitting(false);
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
    <div className="task-page">
      <header className="task-header">
        <div className="task-logo">BloomSpace</div>

        <nav className="task-nav">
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

        <div className="task-top-right">
          <button
            className="task-rating-btn"
            onClick={() => (window.location.hash = "rating")}
          >
            ★ Rating
          </button>

          <button
            className="task-signout-btn"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="task-dotted"></div>

      <main className="task-main">
        {error && (
          <p
            role="alert"
            style={{ color: "#b45309", margin: "12px 0" }}
          >
            {error}
          </p>
        )}

        {loading && <p>Loading task information...</p>}

        {/* TASK DETAILS */}
        <section className="task-detail-card">
          <button
            className="task-back"
            onClick={() =>
              (window.location.hash = `internship-cycle?cycle=${task.cycle}`)
            }
          >
            ← BACK TO TASK BOARD
          </button>

          <div className="task-pills">
            <span className="task-pill">Task {task.id}</span>
            <span className="task-pill">{task.level}</span>
            <span className="task-pill">Window: {task.window}</span>
            <span className="task-pill">
              Month {task.month} of {task.cycle}
            </span>
          </div>

          <h1>{task.title}</h1>

          <p className="task-detail-sub">{task.desc}</p>

          <div className="task-window-box">
            <div>
              <p className="task-window-label">TASK WINDOW</p>

              <p className="task-timer">
                {formatTime(secondsLeft)}
              </p>

              {secondsLeft === 0 && (
                <p className="task-expired">
                  Time don finish — Reset to try again
                </p>
              )}
            </div>

            <div className="task-window-actions">
              <button
                className="task-window-btn"
                onClick={() => setIsPaused(!isPaused)}
              >
                {isPaused ? "▶ Resume" : "|| Pause"}
              </button>

              <button
                className="task-window-btn"
                onClick={() =>
                  setSecondsLeft((prev) =>
                    Math.max(0, prev - 3600)
                  )
                }
              >
                → Fast-forward
              </button>

              <button
                className="task-window-btn"
                onClick={() => {
                  setSecondsLeft(totalSeconds);
                  setIsPaused(false);
                }}
              >
                ↻ Reset
              </button>
            </div>
          </div>
        </section>

        {/* DELIVERABLES */}
        <section className="task-deliver-card">
          <div className="task-deliver-top">
            <p className="task-deliver-kicker">
              DELIVERABLES / OUTCOME CHECKLIST · {doneCount} OF 3
            </p>

            <span>{progress}%</span>
          </div>

          <div className="task-deliver-bar">
            <div
              className="task-deliver-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <p className="task-deliver-sub">
            Complete all three deliverables before submitting your task
            for review.
          </p>

          {/* DELIVERABLE 1 */}
          <div className="deliver-row">
            <div>
              <p className="deliver-title">
                {checked[0] ? "●" : "○"} Project kickoff brief
              </p>

              <p className="deliver-desc">
                Define the goal, stakeholders and expected outcome.
              </p>
            </div>

            <button
              className={
                checked[0] ? "deliver-btn done" : "deliver-btn"
              }
              onClick={() => toggleCheck(0)}
            >
              {checked[0] ? "✓ Done" : "Check & submit"}
            </button>
          </div>

          {/* DELIVERABLE 2 */}
          <div className="deliver-row">
            <div>
              <p className="deliver-title">
                {checked[1] ? "●" : "○"} Milestone and responsibility plan
              </p>

              <p className="deliver-desc">
                List the key steps, owners and target dates.
              </p>
            </div>

            <button
              className={
                checked[1] ? "deliver-btn done" : "deliver-btn"
              }
              onClick={() => toggleCheck(1)}
            >
              {checked[1] ? "✓ Done" : "Check & submit"}
            </button>
          </div>

          {/* DELIVERABLE 3 */}
          <div className="deliver-row">
            <div>
              <p className="deliver-title">
                {checked[2] ? "●" : "○"} Deliverable 3 (link)
              </p>

              <p className="deliver-desc">
                Share a link to your project workspace.
              </p>
            </div>

            <div className="deliver-link-row">
              <input
                className="deliver-input"
                placeholder="https://..."
                value={link}
                onChange={(e) => {
                  setLink(e.target.value);

                  if (checked[2]) {
                    setChecked((previous) => [
                      previous[0],
                      previous[1],
                      false,
                    ]);
                  }
                }}
              />

              <button
                className={
                  checked[2]
                    ? "deliver-btn done"
                    : "deliver-btn white-btn"
                }
                onClick={() => {
                  if (!link.trim()) {
                    alert("Paste your link first");
                    return;
                  }

                  toggleCheck(2);
                }}
              >
                {checked[2] ? "✓ Done" : "Submit link"}
              </button>
            </div>
          </div>

          <div className="deliver-bottom">
            <span>{3 - doneCount} DELIVERABLES OUTSTANDING</span>

            <button
              className={
                canSubmit
                  ? "submit-review-btn active"
                  : "submit-review-btn"
              }
              onClick={handleSubmitForReview}
              disabled={submitting}
            >
              {submitting
                ? "Submitting..."
                : "Submit task for review"}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
