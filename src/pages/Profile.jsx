
import React, { useState, useEffect } from "react";
import "./Profile.css";
import { api } from "../lib/api";

const TRACKS = [
  {
    id: "digital-marketing",
    name: "Digital Marketing",
    desc: "Connect audiences, campaigns and measurable results.",
  },
  {
    id: "program-coordinator",
    name: "Program Coordinator",
    desc: "Plan, coordinate and deliver programs end-to-end.",
  },
  {
    id: "operations",
    name: "Operations",
    desc: "Systems, processes and smooth day-to-day delivery.",
  },
  {
    id: "design",
    name: "Design",
    desc: "Research, wireframes and polished interfaces.",
  },
  {
    id: "data",
    name: "Data",
    desc: "Clean data, dashboards and clear insights.",
  },
];

function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem("bloomUser") || "{}");
  } catch {
    return {};
  }
}

export default function Profile() {
  const saved = getSavedUser();

  const [fullName, setFullName] = useState(
    saved.name || saved.fullName || "User name"
  );

  const [email, setEmail] = useState(
    saved.email || "Your registered email"
  );

  const [track, setTrack] = useState(
    localStorage.getItem("bloomTrack") ||
      saved.track ||
      "digital-marketing"
  );

  const [savedMsg, setSavedMsg] = useState("");
  const [tasksReviewed, setTasksReviewed] = useState(0);
  const [modulesDone, setModulesDone] = useState(0);
  const [internshipDays, setInternshipDays] = useState(0);
  const [averageReview, setAverageReview] = useState("—");
  const [reliability, setReliability] = useState(100);
  const [rating, setRating] = useState("5.0");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // LOAD PROFILE AND PROGRESS
  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api("/profile");
        const data = response.data || response;

        // Load profile details
        if (data.user) {
          const user = data.user;

          setFullName(
            user.fullName || user.name || "User name"
          );

          setEmail(user.email || "Your registered email");

          if (user.track) {
            setTrack(user.track);
            localStorage.setItem("bloomTrack", user.track);
          }

          localStorage.setItem(
            "bloomUser",
            JSON.stringify({
              ...getSavedUser(),
              ...user,
            })
          );
        }

        // Load progress information
        if (data.progress) {
          setTasksReviewed(data.progress.tasksReviewed ?? 0);
          setModulesDone(data.progress.modulesDone ?? 0);
          setInternshipDays(data.progress.internshipDays ?? 0);
          setAverageReview(
            data.progress.averageReview ?? "—"
          );
          setReliability(data.progress.reliability ?? 100);
          setRating(data.progress.rating ?? "5.0");
        }
      } catch (err) {
        console.error("Profile API error:", err);

        setError(
          "Could not load your profile from the server. Showing saved information."
        );

        // Use locally saved information if the API is unavailable
        const user = getSavedUser();

        setFullName(
          user.name || user.fullName || "User name"
        );

        setEmail(user.email || "Your registered email");

        setTrack(
          localStorage.getItem("bloomTrack") ||
            user.track ||
            "digital-marketing"
        );

        try {
          const portfolio = JSON.parse(
            localStorage.getItem("bloomPortfolio") || "[]"
          );

          const completed = portfolio.filter(
            (item) =>
              item.status === "completed" || item.completed
          ).length;

          setTasksReviewed(completed);

          const workspace = JSON.parse(
            localStorage.getItem("bloomWorkspaceProgress") || "null"
          );

          if (workspace && workspace.done) {
            setModulesDone(workspace.done);
          }
        } catch (storageError) {
          console.error("Saved progress error:", storageError);
        }
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const activeTrack =
    TRACKS.find((item) => item.id === track) || TRACKS[0];

  // SAVE PROFILE
  const handleSave = async () => {
    const updatedName = fullName.trim() || "User name";

    try {
      setSaving(true);
      setSavedMsg("");
      setError("");

      const response = await api("/profile", {
        method: "PUT",
        body: JSON.stringify({
          fullName: updatedName,
          track,
        }),
      });

      const data = response.data || response;

      // Update local user information after successful save
      const nextUser = {
        ...getSavedUser(),
        name: updatedName,
        fullName: updatedName,
        email,
        track,
      };

      localStorage.setItem(
        "bloomUser",
        JSON.stringify(nextUser)
      );

      localStorage.setItem("bloomTrack", track);

      if (data.user) {
        localStorage.setItem(
          "bloomUser",
          JSON.stringify({
            ...nextUser,
            ...data.user,
          })
        );
      }

      setSavedMsg("Saved ✓");

      setTimeout(() => {
        setSavedMsg("");
      }, 2000);
    } catch (err) {
      console.error("Save profile error:", err);
      setError(
        "Unable to save changes. Please check your connection and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // SIGN OUT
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

  if (loading) {
    return (
      <div className="prof-page">
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="prof-page">
      <header className="prof-header">
        <div className="prof-logo">BloomSpace</div>

        <nav className="prof-nav">
          <a href="#dashboard">Dashboard</a>
          <a href="#portfolio">Portfolio</a>
          <a href="#analytics">Analytics</a>
          <a href="#roadmap">Roadmap</a>
          <a href="#certificate">Certificate</a>
          <a href="#resources">Resources</a>
          <a href="#community">Community Hub</a>
          <a href="#messages">Messages</a>
          <a href="#profile" className="active">Profile</a>
        </nav>

        <div className="prof-top-right">
          <button
            className="prof-rating-btn"
            onClick={() => (window.location.hash = "rating")}
          >
            ★ Rating
          </button>

          <button
            className="prof-signout-btn"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="prof-dotted"></div>

      <main className="prof-main">
        <h1>Profile &amp; settings</h1>

        <p className="prof-sub">
          Manage your details, career track and workspace record.
        </p>

        {error && <p className="prof-error">{error}</p>}

        <div className="prof-grid">
          {/* LEFT PROFILE CARD */}
          <section className="prof-card">
            <label className="prof-label">FULL NAME</label>

            <input
              className="prof-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="User name"
            />

            <label className="prof-label">
              EMAIL (READ-ONLY)
            </label>

            <input
              className="prof-input readonly"
              value={email}
              readOnly
            />

            <label className="prof-label">
              WORKSPACE (READ-ONLY)
            </label>

            <input
              className="prof-input readonly"
              value="BloomSpace learning workspace"
              readOnly
            />

            <button
              className="prof-save"
              onClick={handleSave}
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : savedMsg || "Save changes"}
            </button>
          </section>

          {/* RIGHT PROGRESS CARD */}
          <section className="prof-card">
            <p className="prof-label">RELIABILITY RATING</p>

            <p className="prof-big">
              {reliability}% <span>★ {rating}</span>
            </p>

            <div className="prof-stats">
              <div>
                <span>TASKS REVIEWED</span>
                <b>{tasksReviewed}</b>
              </div>

              <div>
                <span>INTERNSHIP DAYS</span>
                <b>{internshipDays}</b>
              </div>

              <div>
                <span>AVERAGE REVIEW</span>
                <b>{averageReview}</b>
              </div>

              <div>
                <span>MODULES</span>
                <b>{modulesDone}/3</b>
              </div>
            </div>

            <button
              className="prof-signout-outline"
              onClick={handleSignOut}
            >
              Sign out
            </button>
          </section>
        </div>

        {/* INTERN RECORD */}
        <section className="prof-card prof-wide">
          <p className="prof-label">INTERN RECORD</p>

          <p className="prof-small">
            Your learning and internship activity will appear here
            as you progress.
          </p>

          <div className="prof-empty">
            {tasksReviewed === 0
              ? "No reviewed internship activity yet."
              : `${tasksReviewed} task(s) reviewed. Keep going — your record is growing.`}
          </div>
        </section>

        {/* CAREER TRACK */}
        <section className="prof-card prof-wide">
          <p className="prof-label">CAREER TRACK</p>

          <p className="prof-small">
            Your selected track shapes the modules and tasks in your
            workspace.
          </p>

          <div className="prof-track-list">
            {TRACKS.map((item) => (
              <button
                key={item.id}
                className={
                  track === item.id
                    ? "prof-track active"
                    : "prof-track"
                }
                onClick={() => setTrack(item.id)}
              >
                <span className="prof-radio">
                  {track === item.id ? "●" : "○"}
                </span>

                <span>
                  <b>{item.name}</b>
                  <small>{item.desc}</small>
                </span>
              </button>
            ))}
          </div>

          <div className="prof-track-current">
            <b>Selected:</b> {activeTrack.name} — {activeTrack.desc}
          </div>

          <button
            className="prof-save"
            onClick={handleSave}
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : savedMsg || "Save track"}
          </button>
        </section>
      </main>
    </div>
  );
}
