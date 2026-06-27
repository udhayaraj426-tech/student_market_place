const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('./middleware/auth');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Online users map: userId -> socketId
const onlineUsers = new Map();

function initSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: '*', // Allow all origins for local testing and configuration
      methods: ['GET', 'POST']
    }
  });

  // Authentication Middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;
    if (!token) {
      return next(new Error('Authentication error. No token provided.'));
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
      socket.userId = decoded.id;
      next();
    } catch (err) {
      return next(new Error('Authentication error. Invalid token.'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.userId;
    onlineUsers.set(userId, socket.id);
    socket.join(`room:${userId}`);

    console.log(`Socket user connected: ${userId}`);

    // Join/broadcast presence
    io.emit('user_status', { userId, status: 'online' });

    // Handle incoming message
    socket.on('send_message', async (data, callback) => {
      try {
        const { receiverId, message, imageUrl } = data;
        if (!receiverId || !message) {
          if (callback) callback({ error: 'Missing parameters' });
          return;
        }

        // Save Message to DB
        const savedMsg = await prisma.message.create({
          data: {
            senderId: userId,
            receiverId,
            message,
            imageUrl: imageUrl || null
          }
        });

        // Push message to receiver room
        io.to(`room:${receiverId}`).emit('receive_message', savedMsg);

        // Acknowledge to sender
        if (callback) callback({ success: true, message: savedMsg });

        // Trigger message notifications if user is offline, or as system notification
        const receiverSocketId = onlineUsers.get(receiverId);
        if (!receiverSocketId) {
          // If offline, insert in-app notification in DB
          const sender = await prisma.user.findUnique({
            where: { id: userId },
            select: { name: true }
          });

          await prisma.notification.create({
            data: {
              userId: receiverId,
              type: 'MESSAGE',
              title: `Message from ${sender.name}`,
              message: message.length > 50 ? `${message.substring(0, 50)}...` : message
            }
          });

          // If socket connection exists, push it
          io.to(`room:${receiverId}`).emit('receive_notification', {
            title: `New Message`,
            body: `You received a message from ${sender.name}`
          });
        }

      } catch (err) {
        console.error('Socket message save failed.');
        if (callback) callback({ error: 'Failed to send message' });
      }
    });

    // Handle Typing State
    socket.on('typing', (data) => {
      const { receiverId, isTyping } = data;
      io.to(`room:${receiverId}`).emit('typing', { senderId: userId, isTyping });
    });

    // Handle Disconnect
    socket.on('disconnect', () => {
      onlineUsers.delete(userId);
      io.emit('user_status', { userId, status: 'offline' });
      console.log(`Socket user disconnected: ${userId}`);
    });
  });

  return io;
}

module.exports = { initSocket, onlineUsers };
