import { tracks } from "../data/tracks.js";
import TrackIcon from "../components/TrackIcon.jsx";
import "./TrackOverview.css";

// A person can be a plain name, or an object when you have more details:
// { name: "Edith Jumbo", role: "Data lead", bio: "One line.", link: "https://...", photo: importedImage }
function Person({ person }) {
  if (typeof person === "string") return <li>{person}</li>;

  return (
    <li className="to-person">
      {person.photo && <img className="to-photo" src={person.photo} alt="" />}

      <div>
        <b>{person.name}</b>
        {person.role && <small>{person.role}</small>}
        {person.bio && <small>{person.bio}</small>}
        {person.link && (
          <a href={person.link} target="_blank" rel="noreferrer">
            View profile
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

  return (
    <section className="to-sec">
      <h2>{heading}</h2>
      <div>{body}</div>
    </section>
  );
}

export default function TrackOverview({ trackKey }) {
  const track = tracks[trackKey];
  if (!track) return null;

  const isBloom = trackKey === "bloom";

  return (
    <div className="wrap to-page" style={{ "--c": track.color }}>
      <nav className="to-nav">
        <a href="#">Intern-Net</a>
        <span>{track.name}</span>
      </nav>

      <header className="to-hero">
        <svg className="to-icon" viewBox="-24 -24 48 48" aria-hidden="true">
          <g>
            <TrackIcon type={track.icon} />
          </g>
        </svg>

        <h1>{track.name}</h1>
        <p className="to-lead">{track.short}</p>
      </header>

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
