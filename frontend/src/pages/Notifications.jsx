import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  formatTimeAgo
} from '../api/notificationService';
import './Notifications.css';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  // 🔄 Fetch notifications on load
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const data = await getNotifications();
        setNotifications(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error fetching notifications:', err);
        setError('Failed to load notifications.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  // 👉 Notification click handler
  const handleNotificationClick = async (notification) => {
    try {
      // Mark as read (only if unread)
      if (!notification.is_read) {
        await markAsRead(notification.id);

        setNotifications(prev =>
          prev.map(n =>
            n.id === notification.id ? { ...n, is_read: true } : n
          )
        );
      }

      const role = localStorage.getItem('role');

      // 🔀 Redirect logic
      if (notification.reference_type === 'CHAT' && notification.reference_id) {
        navigate(`/chats/${notification.reference_id}`);
      }
      else if (notification.reference_type === 'CLAIM_REQUEST') {
        if (role === 'admin' || role === 'superadmin') {
          navigate('/admin/chat-requests');
        } else {
          navigate('/my-claims');
        }
      }
      else {
        navigate('/notifications');
      }

    } catch (error) {
      console.error('Error handling notification click:', error);
    }
  };

  // ✅ Mark all as read
  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      setNotifications(prev =>
        prev.map(n => ({ ...n, is_read: true }))
      );
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  // ⏳ Loading state
  if (isLoading) {
    return (
      <div className="notifications-container">
        <div className="notifications-header">
          <h2>Notifications</h2>
        </div>
        <div className="loading-notifications">Loading notifications...</div>
      </div>
    );
  }

  // ❌ Error state
  if (error) {
    return (
      <div className="notifications-container">
        <div className="notifications-header">
          <h2>Notifications</h2>
        </div>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="notifications-container">
      <div className="notifications-header">
        <h2>Notifications</h2>

        {notifications.some(n => !n.is_read) && (
          <button
            onClick={handleMarkAllAsRead}
            className="mark-all-read"
          >
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="no-notifications">
          No notifications to display
        </div>
      ) : (
        <ul className="notifications-list">
          {notifications.map(notification => (
            <li
              key={notification.id}
              className={`notification-item ${
                !notification.is_read ? 'unread' : ''
              }`}
              onClick={() => handleNotificationClick(notification)}
            >
              <div className="notification-content">
                <h4 className="notification-title">
                  {notification.title}
                </h4>

                <p className="notification-message">
                  {notification.message}
                </p>

                <div className="notification-meta">
                  <span className="notification-time">
                    {formatTimeAgo(
                      notification.createdAt || notification.created_at
                    )}
                  </span>

                  {!notification.is_read && (
                    <span className="unread-dot"></span>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Notifications;
