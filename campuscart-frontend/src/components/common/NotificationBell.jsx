// campuscart-frontend/src/components/common/NotificationBell.jsx

import { useState, useRef, useEffect } from 'react';
import { useNavigate }                 from 'react-router-dom';
import { useNotifications }            from '../../context/NotificationContext';
import NotificationItem                from './NotificationItem';

/**
 * Dropdown bell in the Navbar.
 * Shows unread badge, lists recent notifications,
 * and marks all as read when opened.
 */
const NotificationBell = () => {
  const {
    notifications, unreadCount,
    markAllAsRead, deleteAll,
  } = useNotifications();

  const [open,    setOpen]    = useState(false);
  const dropdownRef           = useRef(null);
  const navigate              = useNavigate();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpen = () => {
    setOpen((prev) => !prev);
    // Mark all as read when the panel is opened
    if (!open && unreadCount > 0) {
      markAllAsRead();
    }
  };

  const recent = notifications.slice(0, 5);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell button */}
      <button
        onClick={handleOpen}
        aria-label="Notifications"
        className="relative p-2 rounded-lg text-gray-500 hover:text-gray-700
                   hover:bg-gray-100 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002
               6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388
               6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3
               0 11-6 0v-1m6 0H9" />
        </svg>

        {/* Unread badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px]
                           bg-red-500 text-white text-xs font-medium rounded-full
                           flex items-center justify-center px-1 leading-none">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 card shadow-lg z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-900">Notifications</p>
            <div className="flex items-center gap-3">
              <button
                onClick={deleteAll}
                className="text-xs text-gray-400 hover:text-red-500 transition-colors"
              >
                Clear all
              </button>
              <button
                onClick={() => { setOpen(false); navigate('/notifications'); }}
                className="text-xs text-primary-600 hover:text-primary-700"
              >
                See all
              </button>
            </div>
          </div>

          {/* Notification list */}
          <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
            {recent.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-gray-400">No notifications yet</p>
              </div>
            ) : (
              recent.map((notification) => (
                <NotificationItem
                  key={notification._id}
                  notification={notification}
                  onClose={() => setOpen(false)}
                />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;