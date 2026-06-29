import { getAuthToken } from "../api/notifications";

const LOGS_URL = "http://4.224.186.213/evaluation-service/logs";

const VALID_LEVELS = ["debug", "info", "warn", "error", "fatal"];
const VALID_PACKAGES = [
  "api",
  "component",
  "hook",
  "page",
  "state",
  "style",
  "auth",
  "config",
  "middleware",
  "utils"
];

/**
 * Sends a structured log to the evaluation service logs endpoint.
 */
export async function logEvent({ stack = "frontend", level = "info", packageName = "utils", message = "" }) {
  // Validate levels and packages
  const normalizedLevel = VALID_LEVELS.includes(level) ? level : "info";
  const normalizedPackage = VALID_PACKAGES.includes(packageName) ? packageName : "utils";
  const normalizedStack = stack === "frontend" ? "frontend" : "frontend";

  // Ensure message is valid and has at least 5 characters (API requirement)
  let normalizedMessage = message;
  if (!normalizedMessage || normalizedMessage.length < 5) {
    normalizedMessage = `Event: ${message || "unknown event description"}`;
  }

  try {
    const token = await getAuthToken();
    const response = await fetch(LOGS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        stack: normalizedStack,
        level: normalizedLevel,
        package: normalizedPackage,
        message: normalizedMessage
      })
    });

    if (!response.ok) {
      console.warn(`[Logger] Failed to send log to server: Status ${response.status}`);
    }
  } catch (err) {
    console.warn("[Logger] Error sending log event:", err.message || err);
  }
}

// Log initialized event on load
logEvent({
  stack: "frontend",
  level: "info",
  packageName: "middleware",
  message: "Logger initialized"
});
