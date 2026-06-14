// src/hooks/useChat.js

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSocket } from '../context/SocketContext';
import { chatAPI } from '../api/chat.api';

/**
 * Manages all state for a single open conversation.
 * Handles: loading history, sending messages,
 * receiving real-time messages, typing indicators.
 */
const useChat = (conversationId, currentUserId) => {
  const { socket }                          = useSocket();
  const [messages,       setMessages]       = useState([]);
  const [loading,        setLoading]        = useState(false);
  const [sending,        setSending]        = useState(false);
  const [typingUsers,    setTypingUsers]    = useState([]);
  const [hasMore,        setHasMore]        = useState(false);
  const [page,           setPage]           = useState(1);
  const typingTimeoutRef                    = useRef(null);

  // ── Load chat history ───────────────────────────────────────────────────
  const loadMessages = useCallback(async (pageNum = 1) => {
    if (!conversationId) return;
    setLoading(true);
    try {
      const { data } = await chatAPI.getMessages(conversationId, pageNum);
      const fetched  = data.data.messages;

      setMessages((prev) =>
        pageNum === 1 ? fetched : [...fetched, ...prev] // prepend older messages
      );
      setHasMore(pageNum < data.data.pagination.totalPages);
      setPage(pageNum);
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  // ── Join room and set up socket listeners ───────────────────────────────
  useEffect(() => {
    if (!socket || !conversationId) return;

    // Join the Socket.io room for this conversation
    socket.emit('joinConversation', conversationId);

    // Listen for new incoming messages
    socket.on('newMessage', (message) => {
      setMessages((prev) => {
        // Prevent duplicates (can happen if sender and receiver are same browser)
        const exists = prev.some((m) => m._id === message._id);
        return exists ? prev : [...prev, message];
      });
    });

    // Listen for typing indicators
    socket.on('userTyping', ({ userId, userName }) => {
      setTypingUsers((prev) =>
        prev.includes(userId) ? prev : [...prev, userId]
      );
    });

    socket.on('userStoppedTyping', ({ userId }) => {
      setTypingUsers((prev) => prev.filter((id) => id !== userId));
    });

    // Mark messages as read when conversation opens
    socket.emit('markAsRead', { conversationId, userId: currentUserId });

    // Load initial messages
    loadMessages(1);

    // Cleanup when user navigates away from the chat
    return () => {
      socket.emit('leaveConversation', conversationId);
      socket.off('newMessage');
      socket.off('userTyping');
      socket.off('userStoppedTyping');
    };
  }, [socket, conversationId, currentUserId, loadMessages]);

  // ── Send a message ──────────────────────────────────────────────────────
  const sendMessage = useCallback(async (content, productId = null) => {
    if (!content?.trim() || !socket) return;

    setSending(true);
    try {
      // Stop typing indicator immediately on send
      socket.emit('stopTyping', { conversationId, userId: currentUserId });

      // Emit through socket (fast path)
      socket.emit('sendMessage', {
        conversationId,
        senderId:  currentUserId,
        content:   content.trim(),
        productId,
      });
    } catch (err) {
      console.error('Send message failed:', err);
    } finally {
      setSending(false);
    }
  }, [socket, conversationId, currentUserId]);

  // ── Typing indicator with debounce ──────────────────────────────────────
  const handleTyping = useCallback((userName) => {
    if (!socket) return;

    socket.emit('typing', { conversationId, userId: currentUserId, userName });

    // Auto-stop typing after 2 seconds of no new keystrokes
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stopTyping', { conversationId, userId: currentUserId });
    }, 2000);
  }, [socket, conversationId, currentUserId]);

  // ── Load older messages (infinite scroll upward) ────────────────────────
  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      loadMessages(page + 1);
    }
  }, [loading, hasMore, page, loadMessages]);

  return {
    messages,
    loading,
    sending,
    typingUsers,
    hasMore,
    sendMessage,
    handleTyping,
    loadMore,
  };
};

export default useChat;