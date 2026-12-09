
import { useState, useEffect } from "react";
import MomohImage from "../images/MOMOH.jpeg";
import "./Momoh.css";
import { api } from "../lib/api";

export default function Momoh() {
  const [brand, setBrand] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBrand = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch brand guidelines from the backend
        const response = await api("/brand");

        setBrand(response.data || response);
      } catch (err) {
        console.error("Brand API error:", err);
        setError("Unable to load brand information.");
      } finally {
        setLoading(false);
      }
    };

    fetchBrand();
  }, []);

  const brandData = brand || {
    name: "BloomSpace",
    whoWeAre:
      "BloomSpace is a technology-centred innovation environment that nurtures creativity, unlocks human potential and turns ambitious ideas into reality. Growth is continuous, imagination drives discovery, and every idea is an opportunity to create something meaningful.",
    promise: "Beyond Limits. Into Possibilities.",
    voice:
      "Ambitious, clear and encouraging. We speak like a mentor who has built the thing, never like a lecturer.",
    principles: [
      {
        title: "Boundless Thinking",
        description:
          "Challenging conventional assumptions and exploring possibilities beyond perceived limitations.",
      },
      {
        title: "Potential Development",
        description:
          "Enabling individuals to grow their skills, confidence, creativity and technical capability.",
      },
      {
        title: "Possibility Exploration",
        description:
          "Investigating new concepts, unconventional approaches and emerging technological opportunities.",
      },
      {
        title: "Idea-to-Innovation",
        description:
          "Transforming abstract ideas into prototypes, functional systems and practical solutions.",
      },
    ],
  };

  if (loading) {
    return <div className="momoh-page">Loading brand guidelines...</div>;
  }

  return (
    <div className="momoh-page">
      {/* TOP BAR */}
      <header className="momoh-top">
        <b className="momoh-logo">{brandData.name || "BloomSpace"}</b>
        <span className="momoh-top-right">
          BLOOMSPACE - BRAND GUIDELINES
        </span>
      </header>

      {error && <p>{error}</p>}

      {/* BRAND ESSENCE CARD */}
      <section className="essence-card">
        <div className="essence-left">
          <span className="essence-kicker">02 - ESSENCE</span>
          <h1>BRAND ESSENCE</h1>

          <span className="essence-label">WHO WE ARE</span>
          <p className="essence-text">{brandData.whoWeAre}</p>

          <span className="essence-label">PROMISE</span>
          <p className="essence-promise">{brandData.promise}</p>

          <span className="essence-label">VOICE (PROPOSED)</span>
          <p className="essence-text">{brandData.voice}</p>
        </div>

        <div className="essence-right">
          <img src={MomohImage} alt="BloomSpace member working" />
        </div>
      </section>

      {/* FOUR CORE PRINCIPLES */}
      <section className="principles">
        <span className="essence-label">FOUR CORE PRINCIPLES</span>

        <div className="principles-grid">
          {brandData.principles?.map((principle, index) => (
            <div key={index}>
              <h3>{principle.title}</h3>
              <p>{principle.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
