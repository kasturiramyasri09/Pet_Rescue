import axios from './axiosConfig';

// Get all notifications
export const getNotifications = async () => {
  const response = await axios.get('/notifications');
  return response.data.notifications || [];
};

// Get unread notification count
export const getUnreadCount = async () => {
  const response = await axios.get('/notifications/unread-count');
  return response.data.unreadCount || 0;
};

// Mark a notification as read
export const markAsRead = async (notificationId) => {
  await axios.put(`/notifications/${notificationId}/read`);
};

// Mark all notifications as read
export const markAllAsRead = async () => {
  await axios.put('/notifications/read-all');
};

// Format time ago (unchanged – this is fine)
export const formatTimeAgo = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60
  };

  for (const [unit, secondsInUnit] of Object.entries(intervals)) {
    const interval = Math.floor(seconds / secondsInUnit);
    if (interval >= 1) {
      return `${interval} ${unit}${interval === 1 ? '' : 's'} ago`;
    }
  }

  return 'Just now';
};
