import { useState, useEffect } from "react";
import { fetchNotifications } from "../api/notifications";
import { logEvent } from "../utils/logger";

const PRIORITY_WEIGHTS = {
  Placement: 3,
  Result: 2,
  Event: 1
};

export function useNotifications(page = 1, filter = "All") {
  // Log hook execution
  logEvent({
    stack: "frontend",
    level: "debug",
    packageName: "hook",
    message: `Hook executed for page ${page} and filter ${filter}`
  });

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [readIds, setReadIds] = useState(() => {
    try {
      const stored = localStorage.getItem("read_notifications");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      logEvent({
        stack: "frontend",
        level: "debug",
        packageName: "api",
        message: `Fetching notifications for page ${page}, filter ${filter}`
      });
      try {
        const data = await fetchNotifications({ page, limit: 5, notification_type: filter });
        if (active) {
          setNotifications(data?.notifications ?? []);
          logEvent({
            stack: "frontend",
            level: "info",
            packageName: "api",
            message: `Notifications loaded successfully: fetched ${data?.notifications?.length || 0} items`
          });
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load notifications");
          logEvent({
            stack: "frontend",
            level: "error",
            packageName: "api",
            message: `Notification fetch failed: ${err.message}`
          });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [page, filter]);

  const markAsRead = (id) => {
    if (!readIds.includes(id)) {
      const updated = [...readIds, id];
      setReadIds(updated);
      try {
        localStorage.setItem("read_notifications", JSON.stringify(updated));
      } catch (err) {
        console.warn("localStorage write failed:", err);
      }
      logEvent({
        stack: "frontend",
        level: "info",
        packageName: "state",
        message: `Notification marked read: ${id}`
      });
    }
  };

  // Client-side Priority Sorting
  const priorityNotifications = [...notifications].sort((a, b) => {
    const weightA = PRIORITY_WEIGHTS[a.type] || 0;
    const weightB = PRIORITY_WEIGHTS[b.type] || 0;

    if (weightA !== weightB) {
      return weightB - weightA; // Higher weight first
    }

    const timeA = new Date(a.timestamp).getTime();
    const timeB = new Date(b.timestamp).getTime();
    return timeB - timeA; // Newer timestamp first
  });

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  return {
    notifications,
    priorityNotifications,
    loading,
    error,
    readIds,
    unreadCount,
    markAsRead
  };
}



