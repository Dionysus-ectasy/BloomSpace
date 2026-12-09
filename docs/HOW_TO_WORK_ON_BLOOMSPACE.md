# How to work on BloomSpace (frontend)

Plain-language guide: where things are, how to make a change, how to push it, and how to add pictures.

## 1. Where things live

| I want to change... | Open this file |
|---|---|
| Home page text and buttons | `src/pages/Home.jsx` |
| The big "i" and the five track circles | `src/components/NetworkDiagram.jsx` |
| Track page text, tools, tasks, **people and roles** | `src/data/tracks.js` |
| Look of a track page | `src/pages/TrackOverview.css` |
| Sign-up screens (details, code, workspace) | `src/pages/Signup.jsx` |
| Log-in screen | `src/pages/Login.jsx` |
| Google button | `src/components/GoogleButton.jsx` |
| Terms and Privacy pages | `src/pages/prosper.jsx` and `src/pages/PrivacyPolicy.jsx` |
| Brand page (`#brand`) | `src/pages/Momoh.jsx` |
| Every call to the backend | `src/lib/api.js` (nothing else calls `fetch`) |
| Pictures | `src/images/` |
| Web addresses (backend, Google ID) | `.env` (your computer) and Render's Environment tab (live) |

Page addresses use `#`: `#signup`, `#login`, `#dashboard`, `#cyber`, `#brand` and so on. The list is in `src/App.jsx`.

## 2. Making a change (the loop)

1. **Get the latest code:** `git checkout main`, then `git pull`.
2. **Start a branch for your piece of work:** `git checkout -b feature/short-name`
   (example: `feature/home-photos`).
3. **Run the site:** `npm run dev`, then open the address it prints (usually http://localhost:5173).
4. **Edit in VS Code and save.** The browser updates by itself.
   If you change `.env`, stop (Ctrl+C) and run `npm run dev` again.
5. **Check it before you push:**
   - Click through the page you changed, and one other page.
   - Run `npm run build`. It must finish with "built in ..." and no red errors.
     (A build error on your computer means the Render deploy will fail too.)
6. **Push it** (next section).

## 3. Pushing your change

### In the terminal

```
git status                          # shows which files you changed
git add .                           # pick all of them
git commit -m "Add photos to the home page"
git push -u origin feature/short-name
```

The first push of a new branch needs `-u origin feature/short-name`. After that, `git push` is enough.

### In VS Code (same thing, with buttons)

1. Click the **Source Control** icon (branch symbol) on the left.
2. Click **+** next to the files you want to include (or next to "Changes" for all).
3. Type a short message in the box and click **Commit**.
4. Click **Publish Branch** (first time) or **Sync Changes**.

### Then

1. Open GitHub. A yellow bar offers **Compare & pull request**. Click it, say in one or two lines what you changed, and create the pull request.
2. A teammate reads it. The team rule is that every change gets read before it is merged, and the reviewer will ask "what does this do?", so be ready to explain each line without AI.
3. After it is merged: `git checkout main`, then `git pull`. Start the next piece on a new branch.
4. **Render redeploys by itself** when `main` changes (if Auto-Deploy is on, which is the default). Open your service on Render and watch the **Logs** tab until it says the deploy is live. Then open the live site and check what you changed.

A tiny fix can go straight to `main`: `git pull`, change, `git add .`, `git commit -m "..."`, `git push`. Use branches and pull requests for anything bigger.

### Things that go wrong

| Problem | Fix |
|---|---|
| "rejected ... fetch first" when pushing | Someone pushed before you. Run `git pull`, then `git push` again. |
| Merge conflict after `git pull` | VS Code marks the clashing lines. Choose Accept Current, Accept Incoming or Accept Both, save, then `git add .` and `git commit`. |
| I changed a file by mistake (not committed yet) | `git restore src/path/to/file` puts it back. |
| I already committed something wrong | `git revert HEAD` makes a new commit that undoes it. Do not delete history on a shared branch. |
| `.env` or `node_modules` shows up in Source Control | Stop. Do not commit them. Do the one-time cleanup in `SETUP_GOOGLE_AND_RENDER.md` (section 3). |
| Render build fails | Open the Logs tab and read the first red line. Run `npm run build` on your computer, which shows the same error. |
| Live site shows old content | Hard refresh (Ctrl+Shift+R). If it is still old, check the deploy finished on Render. |
| Variables changed on Render but nothing changed | `VITE_` variables are baked in at build time. Click **Manual Deploy** and redeploy. |

## 4. Adding pictures to the first page

1. **Prepare the picture.** Many students use mobile data, so keep it under about 300 KB: crop it, then compress it (squoosh.app is free). Name it in lowercase with no spaces, for example `hero.jpg`.
2. **Put it in `src/images/`.** Drag it into that folder in VS Code's Explorer.

### Option A: one picture in the hero box

In `src/pages/Home.jsx`, add an import at the top, next to the other imports:

```jsx
import heroPhoto from "../images/hero.jpg";
```

Then add the picture inside the hero section, just above `<div className="btns">`:

```jsx
<img
  className="hero-photo"
  src={heroPhoto}
  alt="Students working on an internship task"
/>
```

Add this to the bottom of `src/pages/Home.css`:

```css
.hero-photo {
  display: block;
  width: 100%;
  max-height: 220px;
  object-fit: cover;
  border-radius: 16px;
  margin: 20px 0 4px;
}
```

### Option B: a row of the track photos under the diagram

The track photos (`cyber.jpg`, `data.jpg` and so on) are already in `src/data/tracks.js`, so you only need to show them.

In `Home.jsx`, add this import:

```jsx
import { tracks } from "../data/tracks.js";
```

Then add this right after `<NetworkDiagram />`:

```jsx
<div className="photo-strip">
  {Object.entries(tracks).map(([key, t]) => (
    <a key={key} href={`#${key}`} className="photo-card" style={{ "--c": t.color }}>
      <img src={t.image} alt={t.name} />
      <span>{t.name}</span>
    </a>
  ))}
</div>
```

And add this to the bottom of `Home.css`:

```css
.photo-strip {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 14px;
  margin-top: 24px;
}
.photo-card {
  position: relative;
  display: block;
  overflow: hidden;
  border-radius: 16px;
  border: 1px solid var(--c);
  text-decoration: none;
  transition: transform 0.2s;
}
.photo-card:hover { transform: translateY(-4px); }
.photo-card img { display: block; width: 100%; height: 140px; object-fit: cover; }
.photo-card span {
  position: absolute;
  left: 0; right: 0; bottom: 0;
  padding: 8px 12px;
  font-weight: 600;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.75));
}
```

### Swapping an existing picture

Save the new picture over the old one with the **same file name** in `src/images/` (for example `intern-net-logo.jpg` is the big "i"; use a square picture). Nothing else needs to change.

### If the picture does not show

- The file name in the import must match exactly, including capital letters. Render runs on Linux, where `Hero.JPG` and `hero.jpg` are different files, even though Windows treats them as the same.
- The file must be inside `src/images/`, and the `../images/` path in the import must match where the page file is.
- Stop and restart `npm run dev` after adding a new file.
- Add `alt="..."` text to every picture. It helps people on slow connections and screen readers.

## 5. Know what each new piece does (the team rule)

You must be able to explain every line without AI. This list helps.

| File | What it does, in one line |
|---|---|
| `src/lib/api.js` | The one place that talks to the backend. Retries while Render wakes up, and turns network errors into plain sentences. |
| `src/lib/session.js` | Saves who is logged in, safely, so a blocked browser setting cannot crash the app. |
| `src/lib/google.js` | Reads the Google client ID from `.env` and says whether Google sign-in is switched on. |
| `src/components/GoogleButton.jsx` | Loads Google's script and shows Google's own button. Hands Google's token to the page that uses it. |
| `src/pages/Signup.jsx` | Sign-up in three steps: details, 6-digit code, workspace. Google skips the password but still needs the code. |
| `src/pages/Login.jsx` | Email-and-password login, plus Google. |
| `src/pages/TrackOverview.jsx` | The public page for each track, built from `src/data/tracks.js`. |
| `src/components/NetworkDiagram.jsx` | The five track circles and the big "i" that opens sign-up. |

Lines you can paste into your `DECISIONS.md` (one line per decision and why):

- Google sign-in uses Google's own button; the browser passes Google's token to the API, which checks it, because the browser can never be trusted to say who someone is.
- Every sign-up method, including Google, must enter the emailed 6-digit code, so we always confirm the email ourselves.
- All backend calls go through `src/lib/api.js`, so error handling and the Render wake-up retry live in one place.
- Public track pages read from `src/data/tracks.js`, so adding a person or a photo is a data edit, not a code change.
- The big "i" on the home page opens sign-up (or the dashboard when logged in), so new visitors always have one obvious next step.
