// campuscart-frontend/src/context/NotificationContext.jsx

import {
  createContext, useContext, useState,
  useEffect, useCallback, useRef,
} from 'react';
import { notificationAPI } from '../api/notification.api';
import { useAuth }         from './AuthContext';
import { useSocket }       from './SocketContext';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { user }                              = useAuth();
  const { socket }                            = useSocket();
  const [notifications,  setNotifications]    = useState([]);
  const [unreadCount,    setUnreadCount]       = useState(0);
  const [loading,        setLoading]           = useState(false);
  const hasFetched                             = useRef(false);

  // ── Fetch initial notifications ─────────────────────────────────────────
  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [notifRes, countRes] = await Promise.all([
        notificationAPI.getAll(1),
        notificationAPI.getUnreadCount(),
      ]);
      setNotifications(notifRes.data.data.notifications);
      setUnreadCount(countRes.data.data.count);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user && !hasFetched.current) {
      hasFetched.current = true;
      fetchNotifications();
    }
    if (!user) {
      hasFetched.current = false;
      setNotifications([]);//error
      setUnreadCount(0);
    }
  }, [user, fetchNotifications]);

  // ── Listen for real-time notifications via Socket.io ───────────────────
  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = (notification) => {
      // Prepend new notification to the list
      setNotifications((prev) => [notification, ...prev]);
      // Increment the unread badge
      setUnreadCount((prev) => prev + 1);
    };

    socket.on('newNotification', handleNewNotification);

    return () => {
      socket.off('newNotification', handleNewNotification);
    };
  }, [socket]);

  // ── Mark one as read ────────────────────────────────────────────────────
  const markAsRead = useCallback(async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('markAsRead failed:', err);
    }
  }, []);

  // ── Mark all as read ────────────────────────────────────────────────────
  const markAllAsRead = useCallback(async () => {
    try {
      await notificationAPI.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('markAllAsRead failed:', err);
    }
  }, []);

  // ── Delete one ──────────────────────────────────────────────────────────
  const deleteOne = useCallback(async (id) => {
    try {
      const target = notifications.find((n) => n._id === id);
      await notificationAPI.deleteOne(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      if (target && !target.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('deleteOne failed:', err);
    }
  }, [notifications]);

  // ── Delete all ──────────────────────────────────────────────────────────
  const deleteAll = useCallback(async () => {
    try {
      await notificationAPI.deleteAll();
      setNotifications([]);
      setUnreadCount(0);
    } catch (err) {
      console.error('deleteAll failed:', err);
    }
  }, []);

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      loading,
      markAsRead,
      markAllAsRead,
      deleteOne,
      deleteAll,
      refetch: fetchNotifications,
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {//error
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used inside NotificationProvider');
  return ctx;
};