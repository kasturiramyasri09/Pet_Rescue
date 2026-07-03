import db from '../config/db.js';

// Get all notifications for the current admin
export const getNotifications = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    // Get total count of notifications
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total 
       FROM notifications 
       WHERE user_id = ?`,
      [userId]
    );

    // Get paginated notifications
    const [notifications] = await db.query(
      `SELECT 
         notification_id as id, 
         title, 
         message, 
         type, 
         is_read, 
         reference_id, 
         reference_type, 
         created_at,
         read_at
       FROM notifications 
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, limit, offset]
    );

    // Get unread count
    const [[{ unreadCount }]] = await db.query(
      `SELECT COUNT(*) as unreadCount
       FROM notifications 
       WHERE user_id = ? AND is_read = 0`,
      [userId]
    );

    res.json({
      success: true,
      notifications,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      },
      unreadCount
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
  }
};

// Mark a notification as read
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.user_id;

    // Verify the notification belongs to the user
    const [notification] = await db.query(
      `SELECT notification_id FROM notifications 
       WHERE notification_id = ? AND user_id = ?`,
      [id, userId]
    );

    if (notification.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Notification not found or unauthorized' 
      });
    }

    // Mark as read
    await db.query(
      `UPDATE notifications 
       SET is_read = 1, read_at = NOW() 
       WHERE notification_id = ?`,
      [id]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ success: false, message: 'Failed to update notification' });
  }
};

// Mark all notifications as read
export const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.user_id;

    await db.query(
      `UPDATE notifications 
       SET is_read = 1, read_at = NOW() 
       WHERE user_id = ? AND is_read = 0`,
      [userId]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ success: false, message: 'Failed to update notifications' });
  }
};

// Get unread notifications count
export const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const [[{ unreadCount }]] = await db.query(
      `SELECT COUNT(*) as unreadCount
       FROM notifications 
       WHERE user_id = ? AND is_read = 0`,
      [userId]
    );

    res.json({ success: true, count: unreadCount });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({ success: false, message: 'Failed to get unread count' });
  }
};