import { Card, CardContent, Typography } from "@mui/material";

export function NotificationCard({ notification, isRead, onRead }) {
  return (
    <Card 
      variant="outlined" 
      onClick={() => onRead && onRead(notification.id)}
      sx={{ 
        mb: 1.5, 
        cursor: "pointer",
        transition: "all 0.2s ease-in-out",
        borderLeft: (theme) => isRead ? `1px solid ${theme.palette.divider}` : `5px solid ${theme.palette.primary.main}`,
        backgroundColor: (theme) => isRead ? "background.paper" : theme.palette.action.hover,
        "&:hover": {
          backgroundColor: (theme) => theme.palette.action.selected
        }
      }}
    >
      <CardContent>
        <Typography variant="subtitle2" color="text.secondary">
          {notification?.type || "Notification"}
        </Typography>
        <Typography variant="body1">
          {notification?.message}
        </Typography>
        {notification?.timestamp && (
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
            {notification.timestamp}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}


