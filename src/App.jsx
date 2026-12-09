import { BrowserRouter } from "react-router-dom";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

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
import TrackOverview from "./pages/TrackOverview.jsx";
import Momoh from "./pages/Momoh.jsx";
import Prosper from "./pages/prosper.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";
import { warmUpServer } from "./lib/api";




function AppContent() {
  const [hash, setHash] = useState(window.location.hash.slice(1) || "");
  const [waking, setWaking] = useState(false);

  // Wake the server early, and show a short notice if it is slow to answer
  useEffect(() => {
    warmUpServer();
    const onWaking = () => setWaking(true);
    const onAwake = () => setWaking(false);
    window.addEventListener("bloom:waking", onWaking);
    window.addEventListener("bloom:awake", onAwake);
    return () => {
      window.removeEventListener("bloom:waking", onWaking);
      window.removeEventListener("bloom:awake", onAwake);
    };
  }, []);

  useEffect(() => {
    const updatePage = () => {
      setHash(window.location.hash.slice(1) || "");
      window.scrollTo(0, 0);
    };

    window.addEventListener("hashchange", updatePage);

    return () => window.removeEventListener("hashchange", updatePage);
  }, []);

  const page = pickPage(hash);

  return (
    <>
      {waking && (
        <div
          role="status"
          style={{
            position: "fixed",
            bottom: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 9999,
            maxWidth: "calc(100% - 32px)",
            padding: "10px 16px",
            borderRadius: 999,
            textAlign: "center",
            fontSize: 13,
            background: "#fef3c7",
            color: "#92400e",
            boxShadow: "0 4px 18px rgba(0,0,0,.25)",
          }}
        >
          Waking up the server. The first request can take up to a minute, thanks for waiting.
        </div>
      )}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={hash.split("?")[0].toLowerCase()}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          {page}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function pickPage(hash) {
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
 
  if (cleanHash === "brand") return <Momoh />;
  if (cleanHash === "prosper") return <Prosper />;
  if (cleanHash === "privacy") return <PrivacyPolicy />;

  if (
    cleanHash === "workspace" ||
    cleanHash === "learning" ||
    cleanHash === "learning-workspace"
  ) {
    return <LearningWorkspace />;
  }

  // Public track pages: #cyber, #data, #design, #back, #front, #bloom
  // (the logged-in task page lives at #trackpage)
  if (tracks[cleanHash]) {
    return <TrackOverview trackKey={cleanHash} />;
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
