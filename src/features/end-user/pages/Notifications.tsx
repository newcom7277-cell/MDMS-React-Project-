// src/features/end-user/pages/Notifications.tsx

import { useEffect, useMemo, useState } from "react";

import { useUser } from "../../../shared/context/UserContext";

import { getUserNotifications } from "../services/notificationService";

import type { Notification } from "../types/notificationTypes";

import NotificationCard from "../components/NotificationCard";

type NotificationFilter = "all" | "unread" | "read";

const Notifications = () => {
  // Get logged-in user's information
  const { user } = useUser();

  // Store notifications from API
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Store selected notification for details
  const [selectedNotification, setSelectedNotification] =
    useState<Notification | null>(null);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Current filter
  const [filter, setFilter] = useState<NotificationFilter>("all");

  // Fetch notifications when user changes
  useEffect(() => {
    const fetchNotifications = async () => {
      if (!user?.id) {
        setNotifications([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getUserNotifications(user.id);

        setNotifications(data);
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
        setError("Unable to load notifications. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [user?.id]);

  // Count unread notifications
  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  // Apply selected filter
  const filteredNotifications = useMemo(() => {
    if (filter === "unread") {
      return notifications.filter(
        (notification) => !notification.isRead
      );
    }

    if (filter === "read") {
      return notifications.filter(
        (notification) => notification.isRead
      );
    }

    return notifications;
  }, [notifications, filter]);

  // Open notification details when card is clicked
  const handleNotificationClick = (notification: Notification) => {
    setSelectedNotification(notification);

    // Mark as read in the current page state
    // A backend update API is required to save this permanently
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === notification.id
          ? { ...item, isRead: true }
          : item
      )
    );
  };

  // Close notification details
  const closeDetails = () => {
    setSelectedNotification(null);
  };

  // Format date for notification details
  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            Notifications
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Stay updated with your meter, bills, and payments.
          </p>
        </div>

        {/* Unread count */}
        <div className="flex w-fit items-center gap-2 rounded-full bg-blue-50 px-4 py-2">
          <span className="h-2 w-2 rounded-full bg-blue-600" />

          <span className="text-xs font-medium text-blue-700">
            {unreadCount} unread
          </span>
        </div>
      </div>

      {/* Notification filters */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: "All", value: "all" },
          { label: "Unread", value: "unread" },
          { label: "Read", value: "read" },
        ].map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() =>
              setFilter(item.value as NotificationFilter)
            }
            className={`rounded-lg px-4 py-2 text-xs font-medium transition ${
              filter === item.value
                ? "bg-blue-600 text-white shadow-sm"
                : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Loading state */}
      {loading && (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <p className="text-sm text-gray-500">
            Loading notifications...
          </p>
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Notification list */}
      {!loading && !error && (
        <div className="space-y-3">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                onClick={() =>
                  handleNotificationClick(notification)
                }
              />
            ))
          ) : (
            <div className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-xl">
                🔔
              </div>

              <h3 className="mt-4 text-sm font-semibold text-gray-800">
                No notifications
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                {filter === "unread"
                  ? "You're all caught up!"
                  : "Your notifications will appear here."}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Notification details modal */}
      {selectedNotification && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={closeDetails}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="notification-title"
            className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-blue-600">
                  Notification Details
                </p>

                <h2
                  id="notification-title"
                  className="mt-2 text-lg font-semibold text-gray-900"
                >
                  {selectedNotification.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                aria-label="Close notification"
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            {/* Notification message */}
            <div className="mt-5 rounded-xl bg-gray-50 p-4">
              <p className="text-sm leading-6 text-gray-700">
                {selectedNotification.message}
              </p>
            </div>

            {/* Notification information */}
            <div className="mt-5 space-y-3">
              <div className="flex justify-between gap-4">
                <span className="text-xs text-gray-500">
                  Notification Type
                </span>

                <span className="text-xs font-medium text-gray-700">
                  {selectedNotification.type.replace(/_/g, " ")}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-xs text-gray-500">
                  Date
                </span>

                <span className="text-right text-xs font-medium text-gray-700">
                  {formatDate(selectedNotification.createdAt)}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-xs text-gray-500">
                  Status
                </span>

                <span className="text-xs font-medium text-emerald-600">
                  Read
                </span>
              </div>
            </div>

            {/* Close button */}
            <button
              type="button"
              onClick={closeDetails}
              className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;