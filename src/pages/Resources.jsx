
import React, { useState, useEffect } from "react";
import "./Resources.css";
import { api } from "../lib/api";

const RESOURCES = {
  data: [
    { type: "TEMPLATE", file: "BRIEF.DOCX", title: "Project brief template", desc: "Start with the goal, scope and expected outcome." },
    { type: "TEMPLATE", file: "STAKEHOLDERS.XLSX", title: "Stakeholder map", desc: "Map the people who need to be involved." },
    { type: "TEMPLATE", file: "STATUS.DOCX", title: "Weekly status update", desc: "Keep progress, blockers and next steps visible." },
    { type: "CHEAT SHEET", file: "ESSENTIALS.PDF", title: "Data essentials cheat sheet", desc: "A quick guide to the core terms and methods." },
    { type: "CHECKLIST", file: "HANDOFF.PDF", title: "Handoff checklist", desc: "Never miss a step when you pass work over." },
    { type: "REFERENCE", file: "REFERENCE.PDF", title: "Data dictionary reference", desc: "Common fields, definitions and examples." },
  ],
  design: [
    { type: "TEMPLATE", file: "MOODBOARD.FIG", title: "Moodboard template", desc: "Collect direction, colour and references in one place." },
    { type: "TEMPLATE", file: "WIREFRAME.FIG", title: "Wireframe starter kit", desc: "Start layouts fast with ready-made screens." },
    { type: "CHECKLIST", file: "REVIEW.PDF", title: "Design review checklist", desc: "Check spacing, hierarchy and accessibility before you share." },
    { type: "CHEAT SHEET", file: "TYPE.PDF", title: "Typography cheat sheet", desc: "Sizes, weights and pairing rules that always work." },
    { type: "TEMPLATE", file: "CASE-STUDY.DOCX", title: "Case study template", desc: "Tell the story of your design from problem to result." },
    { type: "REFERENCE", file: "TOKENS.PDF", title: "Design tokens reference", desc: "Colours, spacing and components in one sheet." },
  ],
};

export default function Resources() {
  const [track, setTrack] = useState("data");
  const [resources, setResources] = useState(RESOURCES.data);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState("");

  // Load resources whenever the selected track changes
  useEffect(() => {
    let isMounted = true;

    const fetchResources = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api(
          `/resources?track=${encodeURIComponent(track)}`
        );

        const data = response.data || response;

        if (isMounted && Array.isArray(data.resources)) {
          setResources(data.resources);
        } else if (isMounted) {
          setResources(RESOURCES[track]);
        }
      } catch (err) {
        if (isMounted) {
          // Use the existing resources if the API is unavailable
          setResources(RESOURCES[track]);
          setError("Could not load resources from the server. Showing available resources instead.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchResources();

    return () => {
      isMounted = false;
    };
  }, [track]);

  // Download a resource
  const handleDownload = async (item) => {
    setDownloading(item.title);

    try {
      // If the backend provides a real download URL, use it
      if (item.downloadUrl || item.fileUrl) {
        const downloadUrl = item.downloadUrl || item.fileUrl;

        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = item.file || item.title;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        return;
      }

      // Fallback: create a simple text resource
      const content = `${item.title}

${item.file}

${item.desc}

BloomSpace Resource Library
Track: ${track === "data" ? "Data track" : "Design track"}

---
Use this resource to support the work you are building.`;

      const blob = new Blob([content], {
        type: "text/plain",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${item.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}.txt`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url);
    } catch (err) {
      setError("Unable to download this resource. Please try again.");
    } finally {
      setDownloading("");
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
    <div className="res-page">
      <header className="res-header">
        <div className="res-logo">BloomSpace</div>

        <nav className="res-nav">
          <a href="#dashboard">Dashboard</a>
          <a href="#portfolio">Portfolio</a>
          <a href="#analytics">Analytics</a>
          <a href="#roadmap">Roadmap</a>
          <a href="#certificate">Certificate</a>
          <a href="#resources" className="active">Resources</a>
          <a href="#community">Community Hub</a>
          <a href="#messages">Messages</a>
          <a href="#profile">Profile</a>
        </nav>

        <div className="res-top-right">
          <button
            className="res-rating-btn"
            onClick={() => (window.location.hash = "rating")}
          >
            ★ Rating
          </button>

          <button
            className="res-signout-btn"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="res-dotted"></div>

      <main className="res-main">
        <section className="res-top-card">
          <p className="res-kicker">RESOURCE LIBRARY</p>

          <h1>Useful tools for your next step</h1>

          <p className="res-sub">
            Templates, checklists and references to support the work you are building.
          </p>

          <div className="res-pills">
            <span>{resources.length} files</span>
            <span>Formats</span>
            <span>Tracks</span>
          </div>
        </section>

        <div className="res-tabs">
          <button
            className={track === "data" ? "active" : ""}
            onClick={() => setTrack("data")}
          >
            Data track - 6
          </button>

          <button
            className={track === "design" ? "active" : ""}
            onClick={() => setTrack("design")}
          >
            Design track - 6
          </button>
        </div>

        {error && (
          <p role="alert" style={{ color: "#b45309", margin: "15px 0" }}>
            {error}
          </p>
        )}

        {loading ? (
          <p>Loading resources...</p>
        ) : (
          <div className="res-grid">
            {resources.map((item, i) => (
              <div className="res-card" key={item.id || i}>
                <div className="res-card-top">
                  <span className="res-type">{item.type}</span>
                  <span className="res-file">{item.file}</span>
                </div>

                <h3>{item.title}</h3>

                <p className="res-desc">{item.desc}</p>

                <button
                  className="res-download"
                  onClick={() => handleDownload(item)}
                  disabled={downloading === item.title}
                >
                  {downloading === item.title
                    ? "Downloading..."
                    : "↓ Download"}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
