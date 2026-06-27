const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth');

// Endpoint: Fetch Active Chats (Conversations List)
router.get('/conversations', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch messages involving the user
    const messages = await prisma.message.findMany({
      where: {
        OR: [{ senderId: userId }, { receiverId: userId }]
      },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
        receiver: { select: { id: true, name: true, avatar: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Extract unique conversation contacts
    const contactsMap = new Map();
    messages.forEach((msg) => {
      const contact = msg.senderId === userId ? msg.receiver : msg.sender;
      if (!contactsMap.has(contact.id)) {
        contactsMap.set(contact.id, {
          contact,
          lastMessage: msg.message,
          lastMessageAt: msg.createdAt,
          unread: !msg.isRead && msg.receiverId === userId
        });
      }
    });

    res.json(Array.from(contactsMap.values()));
  } catch (error) {
    console.error('Fetch conversations error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

// Endpoint: Fetch Message History Between Two Users
router.get('/messages/:contactId', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { contactId } = req.params;

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId, receiverId: contactId },
          { senderId: contactId, receiverId: userId }
        ]
      },
      orderBy: { createdAt: 'asc' }
    });

    res.json(messages);
  } catch (error) {
    console.error('Fetch messages error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

// Endpoint: Mark Messages as Read
router.post('/read/:senderId', authenticateToken, async (req, res) => {
  try {
    const receiverId = req.user.id;
    const { senderId } = req.params;

    await prisma.message.updateMany({
      where: {
        senderId,
        receiverId,
        isRead: false
      },
      data: { isRead: true }
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Read messages error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

module.exports = router;
