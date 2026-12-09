# Setup: Google sign-in, local run, Render

## 1. Get a Google client ID (about 5 minutes)
1. Go to console.cloud.google.com and create or pick a project.
2. APIs & Services, then OAuth consent screen: choose External, fill in the app name and support email. While the app is in *Testing*, add your own Google accounts under **Test users**. Publish the app when you're ready for everyone.
3. APIs & Services, then Credentials, then Create credentials, then **OAuth client ID**, type **Web application**.
4. Under **Authorized JavaScript origins** add:
   - `http://localhost:5173`
   - `https://YOUR-SITE.onrender.com` (your live frontend URL, no trailing slash)
5. Copy the Client ID. Give the same ID to the backend engineer.

## 2. Run it on your computer
```
copy .env.example to .env  (Mac/Linux: cp .env.example .env)
# put your values in .env, then:
npm install
npm run dev
```

## 3. Clean the repo before pushing (one time)
`node_modules` and `.env` were committed. With the new `.gitignore` in place:
```
git rm -r --cached node_modules
git rm --cached .env
git rm --cached "vite.config (1).js"
git add .
git commit -m "Add Google sign-in + OTP, fix api layer, clean repo"
git push
```

## 4. Deploy on Render (Static Site)
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Environment tab: add `VITE_API_URL` and `VITE_GOOGLE_CLIENT_ID`.
  These are baked in when the site is built, so after changing them, redeploy.
- No rewrite rules are needed because the app routes with `#` links.
- Then add the final Render URL to Google's Authorized JavaScript origins and to the backend's CORS list.

## 5. Check before you share the link
- Open the live site, sign up with email: you get a code, then the workspace step works.
- Sign up and log in with Google.
- Open `#prosper` and `#privacy` (terms and privacy pages) and `#brand` (brand guidelines).
- Click the big "i" in the middle of the home page diagram: it goes to sign up, or to the dashboard when you are logged in.
- Wait 20 minutes, reload, and try a form: you should see "Waking up the server", not "Failed to fetch".
