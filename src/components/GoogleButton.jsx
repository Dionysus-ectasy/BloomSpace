import { useEffect, useRef, useState } from "react";
import { GOOGLE_CLIENT_ID as CLIENT_ID } from "../lib/google";
import "./GoogleButton.css";

const SCRIPT_SRC = "https://accounts.google.com/gsi/client";

let scriptPromise = null;

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve();

  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error("Google script failed to load"));
      };
      document.head.appendChild(script);
    });
  }

  return scriptPromise;
}

/**
 * Google's own sign-in button.
 * onCredential(idToken) runs after the person picks their Google account.
 * Send that token to the backend (POST /auth/google): never trust it in the browser.
 * locked: show the button but block clicks (used until the terms box is ticked).
 */
export default function GoogleButton({
  text = "continue_with",
  onCredential,
  locked = false,
  onLockedClick,
}) {
  const holder = useRef(null);
  const callback = useRef(onCredential);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    callback.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (!CLIENT_ID) return undefined;
    let cancelled = false;

    loadGoogleScript()
      .then(() => {
        if (cancelled || !holder.current) return;

        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: (response) => {
            if (response?.credential) callback.current?.(response.credential);
          },
        });

        holder.current.innerHTML = "";
        window.google.accounts.id.renderButton(holder.current, {
          theme: "outline",
          size: "large",
          shape: "pill",
          text,
          width: Math.min(holder.current.offsetWidth || 360, 400),
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [text]);

  if (!CLIENT_ID) {
    return import.meta.env.DEV ? (
      <p className="google-note">
        Google sign-in is hidden because VITE_GOOGLE_CLIENT_ID is not set in your .env file.
      </p>
    ) : null;
  }

  return (
    <div className="google-wrap">
      <div ref={holder} className="google-holder" />

      {locked && (
        <div
          className="google-lock"
          role="button"
          tabIndex={0}
          aria-label="Continue with Google"
          onClick={onLockedClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") onLockedClick?.();
          }}
        />
      )}

      {failed && (
        <p className="google-note">
          Google sign-in couldn't load. Check your connection, or continue with email.
        </p>
      )}
    </div>
  );
}
