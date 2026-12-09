
import { useState } from "react";
import Navbar from "../components/Navbar.jsx";
import { api } from "../lib/api";
import "./Waitlist.css";

export default function Waitlist() {
  const [submitted, setSubmitted] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const track = String(formData.get("track") || "").trim();

    if (!name || !email || !track) {
      setError("Please fill in all the fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await api("/waitlist", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          track,
        }),
      });

      setFirstName(name.split(" ")[0]);
      setSubmitted(true);
    } catch (err) {
      setError(err.message || "Unable to join the waitlist. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="wrap waitlist-page">
      <Navbar />

      <div className="waitlist-content">
        <div className="bar"></div>

        {submitted ? (
          <>
            <h1>You’re on the list, {firstName}.</h1>

            <p>
              Thanks for joining. We’ll be in touch when Intern-Net opens for
              your track.
            </p>

            <a className="btn" href="/">
              Back to Intern-Net
            </a>
          </>
        ) : (
          <>
            <h1>Join the waitlist</h1>

            <p>
              Be among the first students to practise real work on Intern-Net.
              We’ll email you when your track opens.
            </p>

            <form onSubmit={handleSubmit}>
              <label>
                Full name
                <input
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Enter your full name"
                />
              </label>

              <label>
                Email
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Enter your email"
                />
              </label>

              <label>
                Track you’re interested in
                <select name="track" required defaultValue="Cybersecurity">
                  <option value="Cybersecurity">Cybersecurity</option>
                  <option value="Data Analysis">Data Analysis</option>
                  <option value="Product Design">Product Design</option>
                  <option value="Backend">Backend</option>
                  <option value="Frontend">Frontend</option>
                </select>
              </label>

              {error && <p className="error-message">{error}</p>}

              <button className="btn primary" type="submit" disabled={loading}>
                {loading ? "Joining..." : "Join the waitlist"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
