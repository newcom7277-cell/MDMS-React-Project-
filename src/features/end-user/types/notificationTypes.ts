// src/features/end-user/types/notificationTypes.ts

// Notification information returned by the API
export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}