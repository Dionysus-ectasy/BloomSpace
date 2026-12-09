
import React, { useState, useEffect } from "react";
import "./Portfolio.css";
import { api } from "../lib/api";

const ALL_TASKS = {
  3: [
    { id: 1, title: "Plan a project kickoff", level: "1★ Beginner", window: "3 days", desc: "Turn a brief into a clear plan, milestones and responsibilities.", month: 1, skill: "Project Planning" },
    { id: 2, title: "Coordinate a cross-team handoff", level: "2★ Intermediate", window: "5 days", desc: "Keep the right people aligned with a clear handover.", month: 2, skill: "Team Coordination" },
    { id: 3, title: "Review and improve a workflow", level: "3★ Expert", window: "2 days", desc: "Identify friction and propose a better way of working.", month: 3, skill: "Workflow Improvement" },
  ],
  6: [
    { id: 1, title: "Map stakeholders & goals", level: "1★ Beginner", window: "4 days", desc: "List everyone involved, what they need, and what success looks like.", month: 1, skill: "Stakeholder Mapping" },
    { id: 2, title: "Build a 2-week delivery plan", level: "2★ Intermediate", window: "7 days", desc: "Turn goals into tasks, owners, deadlines and one weekly check-in.", month: 3, skill: "Delivery Planning" },
    { id: 3, title: "Run a full project review", level: "3★ Expert", window: "5 days", desc: "Present what worked, what failed, and your improved workflow.", month: 6, skill: "Project Review" },
  ],
  9: [
    { id: 1, title: "Shadow a coordinator", level: "1★ Beginner", window: "7 days", desc: "Observe how meetings, plans and follow-ups are really run.", month: 1, skill: "Coordination Basics" },
    { id: 2, title: "Lead a cross-team project", level: "2★ Intermediate", window: "10 days", desc: "Own the plan, unblock the team and keep everyone aligned.", month: 5, skill: "Project Leadership" },
    { id: 3, title: "Design a new coordination system", level: "3★ Expert", window: "7 days", desc: "Propose a better system and prove it saves time.", month: 9, skill: "System Design" },
  ],
  12: [
    { id: 1, title: "Learn the basics of coordination", level: "1★ Beginner", window: "14 days", desc: "Learn goals, stakeholders, plans and clear communication.", month: 1, skill: "Coordination Basics" },
    { id: 2, title: "Manage a real team project", level: "2★ Intermediate", window: "14 days", desc: "Lead planning, handoffs and weekly reviews for a real project.", month: 6, skill: "Team Management" },
    { id: 3, title: "Deliver a capstone & portfolio", level: "3★ Expert", window: "14 days", desc: "Deliver a full project, document evidence and present your portfolio.", month: 12, skill: "Capstone Delivery" },
  ],
};

export default function Portfolio() {
  const [cycleMonths, setCycleMonths] = useState(() => {
    const saved = localStorage.getItem("bloomCycle");
    return saved && ALL_TASKS[Number(saved)] ? Number(saved) : 3;
  });

  const [completedIds, setCompletedIds] = useState([]);
  const [userName, setUserName] = useState("User");
  const [averageReview, setAverageReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load user information and portfolio data
  useEffect(() => {
    const loadPortfolio = async () => {
      try {
        setLoading(true);
        setError("");

        // Load saved cycle
        const savedCycle = localStorage.getItem("bloomCycle");
        const cycle =
          savedCycle && ALL_TASKS[Number(savedCycle)]
            ? Number(savedCycle)
            : 3;

        setCycleMonths(cycle);

        // Load user
        const savedUser = localStorage.getItem("bloomUser");

        if (savedUser) {
          try {
            const user = JSON.parse(savedUser);
            setUserName(user.firstName || user.name || "User");
          } catch (err) {
            console.error("User data error:", err);
          }
        }

        // Load portfolio from backend
        const response = await api("/portfolio");
        const data = response.data || response;

        setCompletedIds(
          Array.isArray(data.completedTaskIds)
            ? data.completedTaskIds.map(Number)
            : []
        );

        setAverageReview(data.averageReview ?? null);
      } catch (err) {
        console.error("Portfolio API error:", err);

        // Use locally saved progress if API is unavailable
        const savedCycle = localStorage.getItem("bloomCycle");
        const cycle =
          savedCycle && ALL_TASKS[Number(savedCycle)]
            ? Number(savedCycle)
            : 3;

        try {
          const savedTasks = JSON.parse(
            localStorage.getItem(`bloomCompletedTasks_${cycle}`) || "[]"
          );

          setCompletedIds(savedTasks);
        } catch {
          setCompletedIds([]);
        }

        setError("Could not load portfolio from the server. Showing saved progress.");
      } finally {
        setLoading(false);
      }
    };

    loadPortfolio();

    const reload = () => loadPortfolio();

    window.addEventListener("hashchange", reload);
    window.addEventListener("storage", reload);

    return () => {
      window.removeEventListener("hashchange", reload);
      window.removeEventListener("storage", reload);
    };
  }, []);

  const tasks = ALL_TASKS[cycleMonths];

  const completedTasks = tasks.filter((task) =>
    completedIds.includes(task.id)
  );

  const deliverablesValidated = completedTasks.length * 3;
  const tasksCompleted = completedTasks.length;
  const skillsEvidenced = completedTasks.length;

  const avgReview =
    averageReview !== null
      ? `${averageReview} ★`
      : completedTasks.length === 0
        ? "—"
        : "Pending";

  // Sign out
  const handleSignOut = async () => {
    try {
      await api("/auth/logout", {
        method: "POST",
      });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.removeItem("bloomUser");
      localStorage.removeItem("bloomToken");
      localStorage.removeItem("bloomLoggedIn");
      localStorage.removeItem("bloomCycle");

      window.location.hash = "Login";
    }
  };

  // Open a task
  const goToTask = (taskId) => {
    window.location.hash = `trackpage?task=${taskId}&cycle=${cycleMonths}`;
  };

  if (loading) {
    return (
      <div className="portfolio-page">
        <p>Loading your portfolio...</p>
      </div>
    );
  }

  return (
    <div className="portfolio-page">
      <header className="portfolio-header">
        <div className="portfolio-logo">BloomSpace</div>

        <nav className="portfolio-nav">
          <a href="#dashboard">Dashboard</a>
          <a href="#portfolio" className="active">Portfolio</a>
          <a href="#analytics">Analytics</a>
          <a href="#roadmap">Roadmap</a>
          <a href="#certificate">Certificate</a>
          <a href="#resources">Resources</a>
          <a href="#community">Community Hub</a>
          <a href="#messages">Messages</a>
          <a href="#profile">Profile</a>
        </nav>

        <div className="portfolio-top-right">
          <button
            className="portfolio-rating-btn"
            onClick={() => (window.location.hash = "rating")}
          >
            ★ Rating
          </button>

          <button
            className="portfolio-signout-btn"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="portfolio-dotted"></div>

      <main className="portfolio-main">
        {error && <p className="portfolio-error">{error}</p>}

        {/* TOP CARD */}
        <section className="portfolio-top-card">
          <div className="portfolio-top-head">
            <div>
              <p className="portfolio-kicker">SKILL PORTFOLIO</p>
              <h1>{userName} proof of work</h1>
              <p className="portfolio-sub">
                A home for the work you have completed and had reviewed.
              </p>
            </div>

            <button
              className="portfolio-board-btn"
              onClick={() =>
                (window.location.hash = `internship-cycle?cycle=${cycleMonths}`)
              }
            >
              Open internship board →
            </button>
          </div>

          <div className="portfolio-stats">
            <div className="portfolio-stat">
              <p className="portfolio-stat-label">DELIVERABLES VALIDATED</p>
              <p className="portfolio-stat-value">
                {deliverablesValidated}/9
              </p>
            </div>

            <div className="portfolio-stat">
              <p className="portfolio-stat-label">TASKS COMPLETED</p>
              <p className="portfolio-stat-value">
                {tasksCompleted}/3
              </p>
            </div>

            <div className="portfolio-stat">
              <p className="portfolio-stat-label">SKILLS EVIDENCED</p>
              <p className="portfolio-stat-value">
                {skillsEvidenced}
              </p>
            </div>

            <div className="portfolio-stat">
              <p className="portfolio-stat-label">AVERAGE REVIEW</p>
              <p className="portfolio-stat-value">{avgReview}</p>
            </div>
          </div>
        </section>

        {/* VALIDATED DELIVERABLES */}
        <div className="portfolio-section-head">
          <p>VALIDATED DELIVERABLES</p>
          <span>TASK DIFFICULTY: 1★</span>
        </div>

        {completedTasks.length === 0 ? (
          <section className="portfolio-empty">
            <h2>Your proof of work starts here</h2>
            <p>
              Complete your first task to start building a portfolio of
              reviewed work.
            </p>

            <button
              className="portfolio-start-btn"
              onClick={() =>
                (window.location.hash = `internship-cycle?cycle=${cycleMonths}`)
              }
            >
              Start a task →
            </button>
          </section>
        ) : (
          <div className="portfolio-list">
            {completedTasks.map((task) => (
              <div key={task.id} className="portfolio-item">
                <div>
                  <div className="portfolio-item-pills">
                    <span>Task {task.id}</span>
                    <span>{task.level}</span>
                    <span>✓ Validated</span>
                  </div>

                  <h3>{task.title}</h3>
                  <p>{task.desc}</p>

                  <p className="portfolio-item-skill">
                    Skill evidenced: <b>{task.skill}</b> · 3 deliverables
                    validated
                  </p>
                </div>

                <button
                  className="portfolio-view-btn"
                  onClick={() => goToTask(task.id)}
                >
                  View task →
                </button>
              </div>
            ))}

            {/* REMAINING TASKS */}
            {tasks
              .filter((task) => !completedIds.includes(task.id))
              .map((task) => (
                <div key={task.id} className="portfolio-item locked">
                  <div>
                    <div className="portfolio-item-pills">
                      <span>Task {task.id}</span>
                      <span>{task.level}</span>
                      <span>○ Not yet validated</span>
                    </div>

                    <h3>{task.title}</h3>
                    <p>{task.desc}</p>
                  </div>

                  <button
                    className="portfolio-start-small"
                    onClick={() => goToTask(task.id)}
                  >
                    Start task →
                  </button>
                </div>
              ))}
          </div>
        )}
      </main>
    </div>
  );
}
