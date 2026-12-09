import { tracks } from "../data/tracks.js";
import LogoImage from "../images/intern-net-logo.jpg";
import "./AuthAside.css";

// Quiet brand panel for the auth pages: the same hub-and-spoke picture as the home page.
const C = 200;

export default function AuthAside() {
  return (
    <aside className="aside" aria-hidden="false">
      <a className="aside-brand" href="#">
        <i aria-hidden="true"></i>
        BloomSpace
      </a>

      <svg className="aside-net" viewBox="0 0 400 400" role="img" aria-label="Intern-Net and its five tracks">
        {Object.entries(tracks).map(([key, t], i) => {
          const a = (t.angle * Math.PI) / 180;
          const x = C + 150 * Math.cos(a);
          const y = C + 150 * Math.sin(a);
          return (
            <g key={key} style={{ "--c": t.color, "--i": i }} className="aside-node">
              <line x1={C} y1={C} x2={x} y2={y} pathLength="1" />
              <circle className="halo" cx={x} cy={y} r="22" />
              <circle className="dot" cx={x} cy={y} r="9" />
            </g>
          );
        })}
        <circle className="hub-ring" cx={C} cy={C} r="52" />
        <clipPath id="asideClip">
          <circle cx={C} cy={C} r="46" />
        </clipPath>
        <image href={LogoImage} x={C - 46} y={C - 46} width="92" height="92" clipPath="url(#asideClip)" />
      </svg>

      <div className="aside-copy">
        <h2>Practise the job before you get the job.</h2>
        <p>Weekly internship-style tasks, honest review, and a portfolio that proves the work.</p>
      </div>
    </aside>
  );
}
