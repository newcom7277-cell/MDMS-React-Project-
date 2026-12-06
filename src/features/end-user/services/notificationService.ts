// src/features/end-user/services/notificationService.ts

import http from "../../auth/services/http";
import type { Notification } from "../types/notificationTypes";

// Fetch notifications for a specific user
export const getUserNotifications = async (
  userId: string
): Promise<Notification[]> => {
  // Call GET /api/Notifications?userId=...
  const response = await http.get<Notification[]>("/Notifications", {
    params: { userId },
  });

  // Sort newest notifications first
  return [...response.data].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
  );
};