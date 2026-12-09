import { motion, useReducedMotion } from "framer-motion";
import { tracks } from "../data/tracks.js";
import ThemeToggle from "../components/ThemeToggle.jsx";
import TrackIcon from "../components/TrackIcon.jsx";
import "./TrackOverview.css";

// A person can be a plain name, or an object with more details:
// { name, role, bio, link, photo }  (everything except name is optional)
function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

function Person({ person }) {
  const p = typeof person === "string" ? { name: person } : person;

  return (
    <li className="to-person">
      {p.photo ? (
        <img className="to-photo" src={p.photo} alt={p.name} loading="lazy" width="96" height="96" />
      ) : (
        <span className="to-photo to-initials" aria-hidden="true">
          {initials(p.name)}
        </span>
      )}

      <div className="to-person-body">
        <b>{p.name}</b>
        {p.role && <span className="to-role">{p.role}</span>}
        {p.bio && <p className="to-bio">{p.bio}</p>}
        {p.link && (
          <a className="to-link" href={p.link} target="_blank" rel="noreferrer">
            View LinkedIn profile
          </a>
        )}
      </div>
    </li>
  );
}

function Section({ heading, content, kind }) {
  let body;

  if (typeof content === "string") {
    body = <p>{content}</p>;
  } else if (kind === "tasks") {
    body = (
      <ul className="to-tasks">
        {content.map(([title, stars, desc]) => (
          <li key={title}>
            <b>{title}</b>
            <em aria-label={`${stars} out of 5 stars`}>
              {"★".repeat(stars)}
              {"☆".repeat(5 - stars)}
            </em>
            <p>{desc}</p>
          </li>
        ))}
      </ul>
    );
  } else if (kind === "chips") {
    body = (
      <ul className="to-chips">
        {content.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  } else {
    body = (
      <ul>
        {content.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }

  const calm = useReducedMotion();

  return (
    <motion.section
      className="to-sec"
      initial={calm ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <h2>{heading}</h2>
      <div>{body}</div>
    </motion.section>
  );
}

export default function TrackOverview({ trackKey }) {
  const track = tracks[trackKey];
  if (!track) return null;

  const isBloom = trackKey === "bloom";

  return (
    <div className="wrap to-page" style={{ "--c": track.color }}>
      <nav className="to-nav">
        <a href="#" className="to-back">
          <span aria-hidden="true">‹</span> Intern-Net
        </a>
        <span className="to-nav-name">{track.name}</span>
        <ThemeToggle />
      </nav>

      <motion.header
        className="to-hero"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <svg className="to-icon" viewBox="-24 -24 48 48" aria-hidden="true">
          <g>
            <TrackIcon type={track.icon} />
          </g>
        </svg>

        <h1>{track.name}</h1>
        <p className="to-lead">{track.short}</p>
      </motion.header>

      {track.sections.map(([heading, content, kind]) => (
        <Section key={heading} heading={heading} content={content} kind={kind} />
      ))}

      <section className="to-sec">
        <h2>People in {isBloom ? "BloomSpace" : "this track"}</h2>
        <div>
          <ul className="to-people">
            {track.people.map((person, i) => (
              <Person key={i} person={person} />
            ))}
          </ul>
        </div>
      </section>

      <div className="to-more">
        <a href="#" style={{ "--k": "#9aa6bd" }}>
          Back to Intern-Net
        </a>

        {!isBloom &&
          Object.entries(tracks)
            .filter(([key]) => key !== trackKey)
            .map(([key, t]) => (
              <a key={key} href={`#${key}`} style={{ "--k": t.color }}>
                {t.name}
              </a>
            ))}
      </div>

      <div className="btns">
        <a className="btn primary" href="#waitlist">
          Join the waitlist
        </a>
        <a className="btn" href="#signup">
          Get started
        </a>
      </div>
    </div>
  );
}
