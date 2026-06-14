// campuscart-frontend/src/components/common/NotificationItem.jsx

import { useNavigate }      from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';

// Map notification type to a navigation URL
const getNotificationURL = (notification) => {
  const { type, refId, refModel } = notification;
  if (type === 'new_message')      return `/chat/${refId}`;
  if (type === 'product_interest') return `/products/${refId}`;
  if (type === 'product_sold')     return `/products/${refId}`;
  return '/notifications';
};

// Map type to an icon color class
const TYPE_COLORS = {
  new_message:      'bg-blue-100 text-blue-600',
  product_interest: 'bg-red-100 text-red-500',
  product_sold:     'bg-green-100 text-green-600',
  system:           'bg-gray-100 text-gray-600',
};

// Map type to icon path
const TypeIcon = ({ type }) => {
  const icons = {
    new_message: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03
             8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512
             15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
    product_interest: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682
                 a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5
                 4.5 0 00-6.364 0z" />
      </svg>
    ),
    product_sold: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  };
  return icons[type] || null;
};

const NotificationItem = ({ notification, onClose }) => {
  const { markAsRead, deleteOne } = useNotifications();
  const navigate = useNavigate();

  const handleClick = async () => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }
    navigate(getNotificationURL(notification));
    onClose?.();
  };

  const timeAgo = getTimeAgo(notification.createdAt);

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50
                  transition-colors cursor-pointer group
                  ${!notification.isRead ? 'bg-primary-50/40' : ''}`}
      onClick={handleClick}
    >
      {/* Sender avatar or type icon */}
      <div className="flex-shrink-0 mt-0.5">
        {notification.sender?.avatar ? (
          <img
            src={notification.sender.avatar}
            alt={notification.sender.name}
            className="w-8 h-8 rounded-full object-cover"
          />
        ) : (
          <div className={`w-8 h-8 rounded-full flex items-center justify-center
                          ${TYPE_COLORS[notification.type] || 'bg-gray-100 text-gray-500'}`}>
            <TypeIcon type={notification.type} />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={`text-sm leading-snug ${
          notification.isRead ? 'text-gray-600' : 'text-gray-900 font-medium'
        }`}>
          {notification.message}
        </p>
        <p className="text-xs text-gray-400 mt-0.5">{timeAgo}</p>
      </div>

      {/* Unread dot + delete button */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {!notification.isRead && (
          <span className="w-2 h-2 bg-primary-500 rounded-full" />
        )}
        <button
          onClick={(e) => { e.stopPropagation(); deleteOne(notification._id); }}
          className="opacity-0 group-hover:opacity-100 text-gray-300
                     hover:text-red-400 transition-all p-0.5"
          aria-label="Delete notification"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

function getTimeAgo(dateStr) {
  const diff  = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 1)  return 'just now';
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days  < 7)  return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default NotificationItem;