import { useState, useEffect } from "react";
import {
  Alert,
  Badge,
  Box,
  CircularProgress,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";

import { NotificationCard } from "../components/NotificationCard";
import { NotificationFilter } from "../components/NotificationFilter";
import { useNotifications } from "../hooks/useNotifications";
import { logEvent } from "../utils/logger";

export function NotificationsPage() {
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);

  const {
    notifications,
    priorityNotifications,
    loading,
    error,
    readIds,
    unreadCount,
    markAsRead
  } = useNotifications(page, filter);

  // Log page mount events
  useEffect(() => {
    logEvent({
      stack: "frontend",
      level: "info",
      packageName: "page",
      message: "Application mounted"
    });
    logEvent({
      stack: "frontend",
      level: "info",
      packageName: "page",
      message: "Notification page mounted"
    });
  }, []);

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    setPage(1);
    logEvent({
      stack: "frontend",
      level: "info",
      packageName: "state",
      message: `Filter changed to: ${newFilter}`
    });
  };

  return (
    <Box sx={{ maxWidth: 720, mx: "auto", px: 2, py: 4 }}>
      <Stack direction="row" alignItems="center" spacing={1.5} mb={3}>
        <Badge badgeContent={unreadCount} color="primary" max={99}>
          <NotificationsIcon sx={{ fontSize: 28 }} />
        </Badge>
        <Typography variant="h5" fontWeight={700}>
          Notifications
        </Typography>
      </Stack>

      <Divider sx={{ mb: 3 }} />

      <Box sx={{ marginBottom: 3 }}>
        <NotificationFilter value={filter} onChange={handleFilterChange} />
      </Box>

      {loading && (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      )}

      {!loading && error && (
        <Alert severity="error">{error}</Alert>
      )}

      {!loading && !error && notifications.length === 0 && (
        <Alert severity="info">No notifications found.</Alert>
      )}

      {!loading && !error && notifications.length > 0 && (
        <Stack spacing={4}>
          {/* Priority Notifications Section */}
          <Box>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom color="primary">
              Priority Notifications
            </Typography>
            <Stack spacing={1.5}>
              {priorityNotifications.map((n) => (
                <NotificationCard 
                  key={`priority-${n.id}`} 
                  notification={n} 
                  isRead={readIds.includes(n.id)}
                  onRead={markAsRead}
                />
              ))}
            </Stack>
          </Box>

          <Divider />

          {/* All Notifications Section */}
          <Box>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom color="text.secondary">
              All Notifications
            </Typography>
            <Stack spacing={1.5}>
              {notifications.map((n) => (
                <NotificationCard 
                  key={`all-${n.id}`} 
                  notification={n} 
                  isRead={readIds.includes(n.id)}
                  onRead={markAsRead}
                />
              ))}
            </Stack>
          </Box>
        </Stack>
      )}

      {/* Pagination is hidden because the API does not provide pagination metadata */}
    </Box>
  );
}



