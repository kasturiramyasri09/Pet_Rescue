import React, { useState, useEffect, useRef } from 'react';
import { FaBell, FaChevronRight } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { getUnreadCount, getNotifications, markAsRead, markAllAsRead } from '../../api/notificationService';
import { formatTimeAgo } from '../../api/notificationService';
import './NotificationIcon.css';

const NotificationIcon = () => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  // Fetch unread count
  const fetchUnreadCount = async () => {
    try {
      const count = await getUnreadCount();
      setUnreadCount(parseInt(count, 10) || 0);
    } catch (error) {
      console.error('Error fetching unread notifications count:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch notifications for dropdown
  const fetchNotifications = async () => {
    try {
      const data = await getNotifications();
      setNotifications(Array.isArray(data) ? data.slice(0, 5) : []); // Show only latest 5
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    fetchUnreadCount();
    // Set up polling every 30 seconds to check for new notifications
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch notifications when dropdown is opened
  useEffect(() => {
    if (isDropdownOpen) {
      fetchNotifications();
    }
  }, [isDropdownOpen]);

  const handleBellClick = (e) => {
    e.stopPropagation();
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleNotificationClick = async (notification) => {
    try {
      // 1️⃣ Mark as read
      if (!notification.is_read) {
        await markAsRead(notification.id);
        setNotifications(prev =>
          prev.map(n =>
            n.id === notification.id ? { ...n, is_read: true } : n
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }

      // 2️⃣ Get role
      const role = localStorage.getItem('role'); // 'admin' or 'user'

      // 3️⃣ Redirect based on notification type
      if (notification.reference_type === 'CHAT' && notification.reference_id) {
        navigate(`/chats/${notification.reference_id}`);
      } 
      else if (notification.reference_type === 'CLAIM_REQUEST') {
        if (role === 'admin' || role === 'superadmin') {
          // For admins, redirect to the specific claim details page if reference_id is available
          if (notification.reference_id) {
            navigate(`/admin-dashboard/claims/${notification.reference_id}`);
          } else {
            navigate('/admin-dashboard/chat-requests');
          }
        } else {
          navigate('/my-claims');
        }
      } 
      else {
        navigate('/notifications');
      }

      setIsDropdownOpen(false);
    } catch (error) {
      console.error('Error handling notification click:', error);
    }
  };


  const handleViewAll = () => {
    navigate('/notifications');
    setIsDropdownOpen(false);
  };

  if (isLoading) {
    return <div className="notification-icon loading"><FaBell /></div>;
  }

  return (
    <div className="notification-container" ref={dropdownRef}>
      <div 
        className={`notification-icon ${isDropdownOpen ? 'active' : ''}`} 
        onClick={handleBellClick}
      >
        <FaBell />
        {unreadCount > 0 && (
          <span className="notification-badge">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </div>

      {isDropdownOpen && (
        <div className="notification-dropdown">
          <div className="notification-dropdown-header">
            <h4>Notifications</h4>
            {unreadCount > 0 && (
              <button 
                onClick={async (e) => {
                  e.stopPropagation();
                  try {
                    await markAllAsRead();
                    setUnreadCount(0);
                    setNotifications(prev => 
                      prev.map(n => ({ ...n, is_read: true }))
                    );
                  } catch (error) {
                    console.error('Error marking all as read:', error);
                  }
                }}
                className="mark-all-read"
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="notification-list">
            {notifications.length > 0 ? (
              notifications.map(notification => (
                <div 
                  key={notification.id}
                  className={`notification-item ${!notification.is_read ? 'unread' : ''}`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="notification-content">
                    <div className="notification-title">{notification.title}</div>
                    <div className="notification-message">{notification.message}</div>
                    <div className="notification-time">
                      {formatTimeAgo(notification.createdAt || notification.created_at)}
                    </div>
                  </div>
                  {!notification.is_read && <div className="unread-dot"></div>}
                </div>
              ))
            ) : (
              <div className="no-notifications">No new notifications</div>
            )}
          </div>

          <div className="notification-footer" onClick={handleViewAll}>
            <span>View all notifications</span>
            <FaChevronRight className="chevron-icon" />
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationIcon;
