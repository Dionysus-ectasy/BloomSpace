import { useState } from "react";
import { tracks } from "../data/tracks.js";
import LogoImage from "../images/intern-net-logo.jpg";
import { isLoggedIn } from "../lib/session";
import TrackIcon from "./TrackIcon.jsx";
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

// The big "i" in the middle: new visitors go to sign up / log in,
// people who are already logged in go to their dashboard.
function openApp() {
  window.location.hash = isLoggedIn() ? "dashboard" : "signup";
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

        {Object.entries(tracks).map(([key, track], index) => {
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
              style={{ "--c": track.color, "--i": index }}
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
                pathLength="1"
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

        {/* THE BIG "i": click it to sign up or log in */}
        <g
          className="network-logo"
          role="link"
          tabIndex="0"
          aria-label="Sign up or log in"
          onClick={openApp}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openApp();
            }
          }}
        >
          <title>Sign up or log in</title>

          <circle
            className="logo-ring"
            cx={CX}
            cy={CY}
            r="100"
            fill="var(--panel)"
            stroke="var(--accent)"
            strokeOpacity=".5"
            strokeWidth="2"
          />

          <image
            href={LogoImage}
            x={CX - 94}
            y={CY - 94}
            width="188"
            height="188"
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