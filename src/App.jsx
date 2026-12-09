import { BrowserRouter } from "react-router-dom";
import { useEffect, useState } from "react";

import Home from "./pages/Home.jsx";
import Waitlist from "./pages/Waitlist.jsx";
import TrackPage from "./pages/TrackPage.jsx";
import { tracks } from "./data/tracks.js";
import Auth from "./pages/Auth.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import LearningWorkspace from "./pages/LearningWorkspace.jsx";
import Internship from "./pages/Internship.jsx";
import Internshipcycle from "./pages/Internshipcycle.jsx";
import Portfolio from "./pages/Portfolio.jsx";
import Analytics from "./pages/Analytics.jsx";
import Roadmap from "./pages/Roadmap.jsx";
import Certificate from "./pages/Certificate.jsx";
import Resources from "./pages/Resources.jsx";
import Community from "./pages/Community.jsx";
import Messages from "./pages/Messages.jsx";
import Profile from "./pages/Profile.jsx";




function AppContent() {
  const [hash, setHash] = useState(window.location.hash.slice(1) || "");

  useEffect(() => {
    const updatePage = () => {
      setHash(window.location.hash.slice(1) || "");
      window.scrollTo(0, 0);
    };

    window.addEventListener("hashchange", updatePage);

    return () => window.removeEventListener("hashchange", updatePage);
  }, []);

  const lowerHash = hash.toLowerCase();
  const cleanHash = lowerHash.split("?")[0];

  if (cleanHash === "signup") return <Auth initialMode="signup" />;
  if (cleanHash === "login") return <Auth initialMode="login" />;
  if (cleanHash === "dashboard") return <Dashboard />;
  if (cleanHash === "waitlist") return <Waitlist />;

  if (cleanHash === "trackpage") return <TrackPage />;

  if (cleanHash === "internship-cycle") return <Internshipcycle />;
  if (cleanHash === "internship") return <Internship />;

  if (cleanHash === "portfolio") return <Portfolio />;
  if (cleanHash === "analytics") return <Analytics />;
  if (cleanHash === "roadmap") return <Roadmap />;
  if (cleanHash === "certificate") return <Certificate />;
  if (cleanHash === "resources") return <Resources />;
  if (cleanHash === "community") return <Community />;
  if (cleanHash === "messages") return <Messages />;
  if (cleanHash === "profile") return <Profile />;

  // ===== CORRECTED: All 3 legal pages =====
 
  if (cleanHash === "prosper") return <Prosper />;
  if (cleanHash === "privacy") return <PrivacyPolicy />;

  if (
    cleanHash === "workspace" ||
    cleanHash === "learning" ||
    cleanHash === "learning-workspace"
  ) {
    return <LearningWorkspace />;
  }

  // Old track pages like #program-coordinator still work
  if (tracks[hash] || tracks[cleanHash]) {
    return <TrackPage trackKey={tracks[hash] ? hash : cleanHash} />;
  }

  if (cleanHash === "rating") {
    return <Dashboard />;
  }

  return <Home />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
