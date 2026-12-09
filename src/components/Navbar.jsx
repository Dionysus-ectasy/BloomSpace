import { useState } from "react";
import { isLoggedIn } from "../lib/session";
import ThemeToggle from "./ThemeToggle.jsx";
import "./Navbar.css";

export default function Navbar({ trackName }) {
  const [open, setOpen] = useState(false);
  const loggedIn = isLoggedIn();
  const close = () => setOpen(false);

  return (
    <header className="top">
      <a className="top-brand" href="#" onClick={close}>
        <i aria-hidden="true"></i>
        <span>{trackName || "Intern-Net"}</span>
      </a>

      <nav className={open ? "top-links open" : "top-links"} aria-label="Main">
        <a href="#waitlist" onClick={close}>Join the waitlist</a>
        {loggedIn ? (
          <a className="top-cta" href="#dashboard" onClick={close}>Open dashboard</a>
        ) : (
          <>
            <a href="#login" onClick={close}>Log in</a>
            <a className="top-cta" href="#signup" onClick={close}>Get started</a>
          </>
        )}
      </nav>

      <div className="top-tools">
        <ThemeToggle />
        <button
          type="button"
          className="top-burger"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span></span>
          <span></span>
        </button>
      </div>
    </header>
  );
}
