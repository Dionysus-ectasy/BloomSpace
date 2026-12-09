// Get the client ID from Google Cloud Console (see docs/SETUP_GOOGLE_AND_RENDER.md).
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
export const GOOGLE_ENABLED = Boolean(GOOGLE_CLIENT_ID);
