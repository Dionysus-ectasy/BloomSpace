# BloomSpace redesign, phase 1

## Install and run
1. Copy everything in this zip into your project, keeping the same folders (it overwrites the old versions).
2. Run `npm install framer-motion`
3. Run `npm run dev`, then `npm run build` before you push.

## What changed
- NEW  src/styles/theme.css       Dark and light colours, fonts, buttons (imported in main.jsx after index.css)
- NEW  src/lib/theme.js           Remembers the chosen theme, follows the device setting the first time
- NEW  src/components/ThemeToggle.jsx/.css, AuthAside.jsx/.css
- EDIT index.html                 New fonts, and a tiny script so the theme never flashes on load
- EDIT index.css, main.jsx, App.jsx   Slimmed reset (colours moved to theme.css), theme import, page transitions
- EDIT Navbar, Home, NetworkDiagram, Auth, Signup, Login, TrackOverview (JSX + CSS)
- EDIT AuthExtras.css, GoogleButton.css, LegalPage.css

Your logic is untouched: api.js, session.js, Google sign-in, the verification flow and every backend call are as before.

## Not touched yet (phase 2)
Dashboard, Learning workspace, Internship, Portfolio, Analytics, Roadmap, Certificate, Resources, Community, Messages, Profile, Waitlist, Momoh (#brand).
They already read the same colour variables (--bg, --ink, --mute, --line, --panel), so they will follow dark/light mode, but they have not been restyled.

