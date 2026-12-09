// Small helpers for saving who is logged in (wrapped so a blocked
// localStorage, e.g. private mode, can never crash the app).

const safe = (fn) => {
  try {
    return fn();
  } catch {
    return undefined;
  }
};

export function pickToken(data) {
  const d = data?.data || data || {};
  return d.token || d.accessToken || d.access_token || null;
}

export function saveToken(data) {
  const token = pickToken(data);
  if (token) safe(() => localStorage.setItem("bloomToken", token));
  return token;
}

export function saveUser(user, extra = {}) {
  const value = { ...user, ...extra };
  safe(() => {
    localStorage.setItem("bloomUser", JSON.stringify(value));
    localStorage.setItem("bloomLoggedIn", "true");
  });
  return value;
}

export function isLoggedIn() {
  return (
    !!safe(() => localStorage.getItem("bloomToken")) ||
    safe(() => localStorage.getItem("bloomLoggedIn")) === "true"
  );
}
