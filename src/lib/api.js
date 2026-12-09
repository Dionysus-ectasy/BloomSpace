const BASE_URL = import.meta.env.VITE_API_URL;

export async function api(endpoint, options = {}) {
  if (!BASE_URL) {
    throw new Error("Backend URL is missing. Check your .env file.");
  }

  const cleanBaseURL = BASE_URL.replace(/\/+$/, "");
  const cleanEndpoint = endpoint.replace(/^\/+/, "");

  const token = localStorage.getItem("bloomToken");

  const response = await fetch(`${cleanBaseURL}/${cleanEndpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message ||
        data.error ||
        `Request failed with status ${response.status}`,
    );
  }

  return data;
}
