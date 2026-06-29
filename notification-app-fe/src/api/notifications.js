const BASE_URL = "http://4.224.186.213/evaluation-service";

let cachedToken = null;
let tokenExpiry = 0;

/**
 * Checks for required environment variables and fetches a fresh auth token.
 */
export async function getAuthToken() {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && now < tokenExpiry - 60) {
    return cachedToken;
  }

  const email = import.meta.env.VITE_API_EMAIL;
  const name = import.meta.env.VITE_API_NAME;
  const rollNo = import.meta.env.VITE_API_ROLL_NO;
  const accessCode = import.meta.env.VITE_API_ACCESS_CODE;
  const clientID = import.meta.env.VITE_API_CLIENT_ID;
  const clientSecret = import.meta.env.VITE_API_CLIENT_SECRET;

  const missing = [];
  if (!email) missing.push("VITE_API_EMAIL");
  if (!name) missing.push("VITE_API_NAME");
  if (!rollNo) missing.push("VITE_API_ROLL_NO");
  if (!accessCode) missing.push("VITE_API_ACCESS_CODE");
  if (!clientID) missing.push("VITE_API_CLIENT_ID");
  if (!clientSecret) missing.push("VITE_API_CLIENT_SECRET");

  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }

  const response = await fetch(`${BASE_URL}/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, name, rollNo, accessCode, clientID, clientSecret })
  });

  if (!response.ok) {
    throw new Error("Authentication failed with status " + response.status);
  }

  const data = await response.json();
  cachedToken = data.access_token;
  tokenExpiry = now + (data.expires_in ?? 3600);
  return cachedToken;
}

/**
 * Fetches notifications and normalizes the properties.
 */
export async function fetchNotifications({ page = 1, limit = 5, notification_type = "All" } = {}) {
  const token = await getAuthToken();
  const url = new URL(`${BASE_URL}/notifications`);
  
  url.searchParams.append("page", page);
  url.searchParams.append("limit", limit);
  
  if (notification_type && notification_type !== "All") {
    url.searchParams.append("notification_type", notification_type);
  }

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Accept": "application/json"
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Failed to fetch notifications (Status ${response.status})`);
  }

  const data = await response.json();
  
  // Response normalization: casing mapping
  const rawNotifications = data?.notifications ?? [];
  const normalizedNotifications = rawNotifications.map((n) => ({
    id: n.ID,
    type: n.Type,
    message: n.Message,
    timestamp: n.Timestamp
  }));

  return { notifications: normalizedNotifications };
}

