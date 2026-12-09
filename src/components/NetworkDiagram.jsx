import { useState } from "react";
import { tracks } from "../data/tracks.js";
import MomohImage from "../images/MOMOH.jpeg";
import "./NetworkDiagram.css";

const CX = 320;
const CY = 320;
const R = 250;

function point(angle, radius) {
  return [
    CX + radius * Math.cos(angle * Math.PI / 180),
    CY + radius * Math.sin(angle * Math.PI / 180)
  ];
}

function TrackIcon({ type }) {
  if (type === "shield")
    return <path d="M0-14L12-9V0C12 8 6 13 0 15C-6 13-12 8-12 0V-9Z" />;

  if (type === "chart")
    return <path d="M-10 10V0M-3 10V-8M4 10V-3M11 10V-12" />;

  if (type === "diamond")
    return (
      <>
        <path d="M0-14L10 0L0 14L-10 0Z" />
        <circle r="3" />
      </>
    );

  if (type === "database")
    return (
      <>
        <ellipse cy="-9" rx="11" ry="4" />
        <path d="M-11-9V9C-11 13 11 13 11 9V-9M-11 0C-11 4 11 4 11 0" />
      </>
    );

  if (type === "code")
    return <path d="M-6-9L-14 0L-6 9M6-9L14 0L6 9M3-12L-3 12" />;

  return (
    <>
      <circle cy="-7" r="6" />
      <circle cy="7" r="6" />
      <circle cx="-7" r="6" />
      <circle cx="7" r="6" />
    </>
  );
}

export default function NetworkDiagram() {
  const [active, setActive] = useState("");

  return (
    <section className="stage">
      <svg
        className={active ? "network has-on" : "network"}
        viewBox="-50 -50 740 740"
        role="group"
        aria-label="Intern-Net tracks"
      >
        <defs>
          <clipPath id="logoClip">
            <circle cx={CX} cy={CY} r="94" />
          </clipPath>
        </defs>

        {Object.entries(tracks).map(([key, track]) => {
          const [x1, y1] = point(track.angle, 104);
          const [x2, y2] = point(track.angle, R - 42);
          const [nx, ny] = point(track.angle, R);

          const labelY =
            ny +
            (Math.sin(track.angle * Math.PI / 180) > 0 ? 74 : -74);

          const width = track.name.length * 9.5 + 40;

          return (
            <g
              key={key}
              className={`network-node ${active === key ? "on" : ""}`}
              style={{ "--c": track.color }}
              tabIndex="0"
              role="link"
              aria-label={track.name}
              onMouseEnter={() => setActive(key)}
              onMouseLeave={() => setActive("")}
              onFocus={() => setActive(key)}
              onBlur={() => setActive("")}
              onClick={() => {
                window.location.hash = key;
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  window.location.hash = key;
                }
              }}
            >
              <line
                className="ln"
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
              />

              <g className="nb">
                <circle
                  className="nd"
                  cx={nx}
                  cy={ny}
                  r="40"
                />

                <g
                  className="ic"
                  transform={`translate(${nx} ${ny})`}
                >
                  <TrackIcon type={track.icon} />
                </g>
              </g>

              <g
                className="lb"
                transform={`translate(${nx} ${labelY})`}
              >
                <rect
                  x={-width / 2}
                  y="-16"
                  width={width}
                  height="32"
                  rx="16"
                />

                <circle
                  cx={-width / 2 + 17}
                  r="5"
                  fill="var(--c)"
                />

                <text x="9" y="5">
                  {track.name}
                </text>
              </g>
            </g>
          );
        })}

        {/* CLICKABLE CENTER IMAGE - GO TO momoh.jsx */}
        <g
          className="network-logo"
          style={{ cursor: "pointer" }}
          role="link"
          tabIndex="0"
          aria-label="Open Momoh page"
          onClick={() => {
            window.location.hash = "momoh";
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              window.location.hash = "momoh";
            }
          }}
        >
          <circle
            cx={CX}
            cy={CY}
            r="100"
            fill="var(--bg)"
            stroke="#5b5ef0"
            strokeOpacity=".5"
            strokeWidth="2"
          />

          <image
            href={MomohImage}
            x={CX - 90}
            y={CY - 90}
            width="180"
            height="180"
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#logoClip)"
          />
        </g>

      </svg>

      <div className="cap" aria-live="polite">
        {active ? (
          <>
            <b style={{ color: tracks[active].color }}>
              {tracks[active].name}
            </b>

            <p>{tracks[active].short}</p>

            <a href={`#${active}`}>
              Open the {tracks[active].name} page
            </a>
          </>
        ) : (
          <>
            <b>Five tracks, one product</b>
            <p>Hover or tap a track to see what it does.</p>
          </>
        )}
      </div>
    </section>
  );
}