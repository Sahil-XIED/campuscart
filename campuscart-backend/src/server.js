// src/server.js
require('dotenv').config();
const validateEnv = require('./utils/validateEnv');
validateEnv(); // exits process if any required var is missing


// Load environment variables FIRST — before any other imports
// This ensures process.env.* is available everywhere

const http      = require('http');
const { Server } = require('socket.io');

const app       = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// ─── Create HTTP server ───────────────────────────────────────────────────────

// We wrap Express in a raw Node HTTP server so Socket.io
// can share the same port as Express.
// socket.io cannot attach directly to an Express app.
const httpServer = http.createServer(app);

// ─── Attach Socket.io ─────────────────────────────────────────────────────────

const io = new Server(httpServer, {
  cors: {
    origin:      process.env.CLIENT_URL || 'http://localhost:5173',
    methods:     ['GET', 'POST'],
    credentials: true,
  },
  // How long (ms) to wait before considering a connection dropped
  pingTimeout:  60000,
});

// Make io accessible anywhere in the app via req.app.get('io')
app.set('io', io);

// Socket event handlers (Phase 7)
 require('./socket/socket.handler')(io);

// ─── Boot sequence ────────────────────────────────────────────────────────────

const startServer = async () => {
  // 1. Connect to MongoDB first
  await connectDB();

  // 2. Only start listening after DB is connected
httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  CampusCart Server
  Mode:    ${process.env.NODE_ENV}
  Port:    ${PORT}
  URL:     http://localhost:${PORT}
  Health:  http://localhost:${PORT}/health
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);
  });
};

startServer();

// ─── Graceful shutdown ────────────────────────────────────────────────────────

// Handle unexpected errors that weren't caught anywhere else.
// These are serious — log them and restart the process.
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // Close the server gracefully before exiting
  httpServer.close(() => process.exit(1));
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  httpServer.close(() => process.exit(1));
});