// src/features/end-user/components/NotificationCard.tsx

import type { Notification } from "../types/notificationTypes";

interface NotificationCardProps {
  notification: Notification;
  onClick: () => void;
}

// Choose an icon based on notification type
const getNotificationIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case "payment_received":
      return {
        icon: "₹",
        color: "bg-emerald-100 text-emerald-700",
      };

    case "bill_generated":
      return {
        icon: "📄",
        color: "bg-blue-100 text-blue-700",
      };

    case "meter_alert":
      return {
        icon: "⚡",
        color: "bg-amber-100 text-amber-700",
      };

    default:
      return {
        icon: "🔔",
        color: "bg-indigo-100 text-indigo-700",
      };
  }
};

const NotificationCard = ({
  notification,
  onClick,
}: NotificationCardProps) => {
  const notificationIcon = getNotificationIcon(notification.type);

  // Format notification date
  const formattedDate = new Date(
    notification.createdAt
  ).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group w-full rounded-xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${
        notification.isRead
          ? "border-gray-200 bg-white"
          : "border-blue-200 bg-blue-50/60"
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Notification icon */}
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-semibold ${notificationIcon.color}`}
        >
          {notificationIcon.icon}
        </div>

        {/* Notification content */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-gray-900">
              {notification.title}
            </h3>

            {/* Unread indicator */}
            {!notification.isRead && (
              <span className="flex items-center gap-1.5 text-xs font-medium text-blue-600">
                <span className="h-2 w-2 rounded-full bg-blue-600" />
                New
              </span>
            )}
          </div>

          <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-600 sm:text-sm">
            {notification.message}
          </p>

          {/* Date and notification type */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-400">
            <span>{formattedDate}</span>

            <span className="text-gray-300">•</span>

            <span className="capitalize">
              {notification.type.replace(/_/g, " ")}
            </span>
          </div>
        </div>

        {/* Open details arrow */}
        <span className="mt-1 text-gray-400 transition group-hover:translate-x-1 group-hover:text-blue-600">
          →
        </span>
      </div>
    </button>
  );
};

export default NotificationCard;