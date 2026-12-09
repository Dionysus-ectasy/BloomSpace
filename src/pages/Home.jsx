
import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar.jsx";
import NetworkDiagram from "../components/NetworkDiagram.jsx";
import { api } from "../lib/api";
import "./Home.css";

export default function Home() {
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [homeData, setHomeData] = useState(null);

  // Load homepage information from backend
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const response = await api("/home", {
          method: "GET",
        });

        setHomeData(response.data || response);
      } catch (err) {
        console.error("Homepage loading error:", err);
      }
    };

    fetchHomeData();
  }, []);

  // Join waitlist
  const handleWaitlist = async (e) => {
    e.preventDefault();

    if (!waitlistEmail.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      await api("/waitlist", {
        method: "POST",
        body: JSON.stringify({
          email: waitlistEmail.trim(),
        }),
      });

      setMessage("You have successfully joined the waitlist!");
      setWaitlistEmail("");
    } catch (err) {
      console.error("Waitlist error:", err);
      setError(
        err.message || "Could not join the waitlist. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Get started
  const handleGetStarted = () => {
    window.location.hash = "Signup";
  };

  return (
    <div className="wrap">
      <Navbar />

      <main className="home">
        <section className="hero">
          <h1>
            {homeData?.title ||
              "Practise the job before you get the job."}
          </h1>

          <p>
            {homeData?.description ||
              "Intern-Net gives students real internship-style tasks every week, honest review, and a portfolio that proves the work. Built by BloomSpace."}
          </p>

          <div className="btns">
            <a className="btn primary" href="#waitlist">
              Join the waitlist
            </a>

            <button
              type="button"
              className="btn primary"
              onClick={handleGetStarted}
            >
              Get started
            </button>
          </div>
        </section>

        <NetworkDiagram />

        {/* WAITLIST SECTION */}
        <section id="waitlist" className="waitlist-section">
          <h2>Join the Intern-Net Waitlist</h2>

          <p>
            Be among the first students to experience practical,
            internship-style learning.
          </p>

          <form onSubmit={handleWaitlist}>
            <input
              type="email"
              placeholder="Enter your email address"
              value={waitlistEmail}
              onChange={(e) => setWaitlistEmail(e.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Joining..." : "Join waitlist"}
            </button>
          </form>

          {message && (
            <p style={{ color: "green" }}>{message}</p>
          )}

          {error && (
            <p style={{ color: "red" }}>{error}</p>
          )}
        </section>
      </main>
    </div>
  );
}
