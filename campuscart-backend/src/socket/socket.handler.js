// src/socket/socket.handler.js

const Message      = require('../models/Message.model');
const Conversation = require('../models/Conversation.model');

/**
 * Central Socket.io event handler.
 * Called once from server.js with the io instance.
 *
 * All real-time events are defined here:
 *   Client emits  → server handles → server broadcasts back
 *
 * Key concept — Rooms:
 *   Each conversation gets its own Socket.io room named by conversationId.
 *   When a user joins a room, events emitted TO that room only reach
 *   sockets that have joined it. Perfect for private chat.
 */
const socketHandler = (io) => {
  // In-memory map: userId (string) → socketId
  // Used to check online status and send direct notifications
  // Note: in production with multiple servers, use Redis instead
  const onlineUsers = new Map();

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // ── USER COMES ONLINE ─────────────────────────────────────────────────
    /**
     * Client emits 'userOnline' right after connecting,
     * passing their userId from the stored JWT.
     *
     * We map userId → socketId so we can:
     * 1. Show online indicators to other users
     * 2. Send direct notifications outside of chat rooms
     */
    // In src/socket/socket.handler.js
// Find the 'userOnline' socket.on block and replace it with this:

socket.on('userOnline', (userId) => {
  if (!userId) return;

  onlineUsers.set(userId, socket.id);
  socket.userId = userId;

  // JOIN a personal room named after the userId
  // This lets us emit directly to a specific user:
  //   io.to(userId).emit('newNotification', ...)
  // Without needing to look up their socketId
  socket.join(userId);

  io.emit('onlineUsers', Array.from(onlineUsers.keys()));
  console.log(`User ${userId} is online. Total: ${onlineUsers.size}`);
});
    // ── JOIN CONVERSATION ROOM ────────────────────────────────────────────
    /**
     * Client emits 'joinConversation' when they open a chat.
     * socket.join(conversationId) puts this socket into that room.
     * Now io.to(conversationId).emit(...) reaches ONLY participants.
     */
    socket.on('joinConversation', (conversationId) => {
      socket.join(conversationId);
      console.log(`Socket ${socket.id} joined room: ${conversationId}`);
    });

    // ── LEAVE CONVERSATION ROOM ───────────────────────────────────────────
    socket.on('leaveConversation', (conversationId) => {
      socket.leave(conversationId);
      console.log(`Socket ${socket.id} left room: ${conversationId}`);
    });

    // ── SEND MESSAGE ──────────────────────────────────────────────────────
    /**
     * The main event. Client emits 'sendMessage' with:
     *   { conversationId, senderId, content, productId? }
     *
     * Server:
     * 1. Saves the message to MongoDB (persistence)
     * 2. Updates conversation's lastMessage and unreadCount
     * 3. Emits 'newMessage' to everyone in the room (real-time delivery)
     */
    socket.on('sendMessage', async (data) => {
      try {
        const { conversationId, senderId, content, productId } = data;

        if (!conversationId || !senderId || !content?.trim()) return;

        // 1. Save to database
        const message = await Message.create({
          conversation: conversationId,
          sender:       senderId,
          content:      content.trim(),
          ...(productId && { product: productId }),
        });

        // 2. Populate sender info for the response
        await message.populate('sender', 'name avatar');
        if (productId) {
          await message.populate('product', 'title images price');
        }

        // 3. Find the other participant to increment their unread count
        const conversation = await Conversation.findById(conversationId);
        const otherParticipant = conversation.participants.find(
          (p) => p.toString() !== senderId
        );

        // 4. Update conversation metadata
        await Conversation.findByIdAndUpdate(conversationId, {
          lastMessage: message._id,
          $inc: { [`unreadCount.${otherParticipant}`]: 1 },
        });

        // 5. Broadcast to everyone in the room (including the sender)
        //    Sender needs it too — for message delivery confirmation
        io.to(conversationId).emit('newMessage', message);

        // 6. If the recipient is online but NOT in this room,
        //    send them a notification so their chat list updates
        const recipientSocketId = onlineUsers.get(otherParticipant?.toString());
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('conversationUpdated', {
            conversationId,
            lastMessage: message,
            unreadCount: 1,
          });
        }
      } catch (error) {
        console.error('sendMessage socket error:', error);
        // Emit error back ONLY to the sender's socket
        socket.emit('messageError', { message: 'Failed to send message' });
      }
    });

    // ── TYPING INDICATOR ──────────────────────────────────────────────────
    /**
     * Client emits 'typing' while the user is actively typing.
     * We broadcast to others in the room (excluding the sender with .to()).
     *
     * socket.to(room) = everyone in the room EXCEPT this socket.
     * io.to(room)     = everyone in the room INCLUDING this socket.
     */
    socket.on('typing', ({ conversationId, userId, userName }) => {
      socket.to(conversationId).emit('userTyping', { userId, userName });
    });

    socket.on('stopTyping', ({ conversationId, userId }) => {
      socket.to(conversationId).emit('userStoppedTyping', { userId });
    });

    // ── MARK MESSAGES AS READ ─────────────────────────────────────────────
    /**
     * Client emits 'markAsRead' when they scroll through messages.
     * We update the DB and notify the sender that messages were seen.
     */
    socket.on('markAsRead', async ({ conversationId, userId }) => {
      try {
        await Message.updateMany(
          {
            conversation: conversationId,
            sender:       { $ne: userId },
            isRead:       false,
          },
          { isRead: true }
        );

        await Conversation.findByIdAndUpdate(conversationId, {
          $set: { [`unreadCount.${userId}`]: 0 },
        });

        // Tell the OTHER person in the room their messages were read
        socket.to(conversationId).emit('messagesRead', {
          conversationId,
          readBy: userId,
        });
      } catch (error) {
        console.error('markAsRead socket error:', error);
      }
    });

    // ── DISCONNECT ────────────────────────────────────────────────────────
    /**
     * Fires automatically when a user closes the tab, loses internet,
     * or their token expires. We clean up the online users map.
     */
    socket.on('disconnect', () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        // Broadcast updated online list
        io.emit('onlineUsers', Array.from(onlineUsers.keys()));
        console.log(`User ${socket.userId} went offline`);
      }
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = socketHandler;