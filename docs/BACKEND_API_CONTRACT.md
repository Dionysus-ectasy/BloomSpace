# BloomSpace: what the frontend now expects from the backend

Base URL comes from `VITE_API_URL`. All requests and responses are JSON.
Logged-in requests send `Authorization: Bearer <token>`.
Errors can use FastAPI's default `{"detail": "message"}`: the frontend shows that text to the user, so make it readable.

## Sign-up and verification (every method must email a 6-digit code)

| Endpoint | Body | Success response |
|---|---|---|
| `POST /auth/signup` | `{ fullName, email, password, track }` | `{ message }` and the 6-digit code is emailed |
| `POST /auth/google` | `{ credential, mode: "signup" \| "login", track? }` | see below |
| `POST /auth/verify-email` | `{ email, code }` | `{ token, user? }` (see note 1) |
| `POST /auth/resend-code` | `{ email }` | `{ message }` |
| `POST /auth/login` | `{ email, password, inviteCode }` | `{ token, user }` |
| `POST /workspaces` (needs token) | `{ name, goal, track }` | `{ user, workspace, token? }` |

**New in this release:** `password` on signup, and `POST /auth/google`.

### POST /auth/google
- `credential` is the Google **ID token** (a JWT). Verify it on the server (for example `google.oauth2.id_token.verify_oauth2_token` with your Google client ID as the audience) and check `email_verified`. Never trust the frontend to say who the user is.
- No password for Google accounts.
- `mode: "signup"`: create the account (store `track`) and email a 6-digit code. Respond `{ user: { fullName, email }, needsVerification: true }`. If the account already exists and is verified, respond `{ user, token, needsVerification: false }`.
- `mode: "login"`: if the email was never verified, respond `{ user: { email }, needsVerification: true }` and resend a code. Otherwise respond `{ user, token, needsVerification: false }`.
- Do not issue a token while `needsVerification` is true.

### Notes
1. `POST /auth/verify-email` must return a `token`: the next screen (`POST /workspaces`) is an authenticated call and the frontend saves that token. The frontend accepts `token`, `accessToken` or `access_token`.
2. Password rule enforced on the frontend: at least 8 characters, with a letter and a number. Please enforce it on the backend too, and hash it (bcrypt/argon2).
3. Codes: 6 digits, expire after a short time (e.g. 10 minutes), limit wrong attempts, and rate-limit resend (the frontend waits 60 seconds between resends).
4. Unverified user tries password login: return a 403 with a clear `detail`, for example "Please verify your email first."

## Other endpoints the app already calls
`GET /` (any 2xx; used to wake the server), `GET /home`, `POST /waitlist` with `{ email }`.

## CORS: the usual cause of "Failed to fetch"
- Allow your frontend origins exactly: the Render site URL (e.g. `https://bloomspace.onrender.com`, no trailing slash) and `http://localhost:5173`.
- Allow headers `Authorization` and `Content-Type`, and all the methods you use.
- The frontend **sends cookies** with every request (`credentials: "include"`). So the backend must use `allow_credentials=True` together with the exact origins above (never `*`). If your backend uses `*` and a token instead, the frontend can switch this off with `VITE_API_CREDENTIALS=false`.
- On https, a login cookie sent between two different Render addresses is "cross-site". It needs `samesite="none"` and `secure=True`, otherwise the browser will not send it back. Safari also blocks cross-site cookies, so the most reliable fix is a custom domain where both sides share a parent (for example `app.yourdomain.com` and `api.yourdomain.com`).
- Add a catch-all exception handler so unexpected 500 errors still carry CORS headers. Otherwise the browser reports them as "Failed to fetch".

## Render notes for the backend
- A free Render web service sleeps after a period of no traffic and takes a while to wake. The frontend retries and shows a "waking up" notice, but a paid instance or an uptime ping avoids it.
- Sending the verification email: check whether your Render plan allows outbound SMTP. An email API over HTTPS (Resend, SendGrid, Brevo) is the safer route.
- Backend env vars needed: the Google client ID (same one as the frontend), email provider key, JWT secret, database URL.
