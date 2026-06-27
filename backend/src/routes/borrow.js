const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth');

// Endpoint: Request a Resource
router.post('/request', authenticateToken, async (req, res) => {
  try {
    const { resourceId, purpose, duration, message } = req.body;

    if (!resourceId || !purpose || !duration) {
      return res.status(400).json({ error: 'Missing required parameters.' });
    }

    const resource = await prisma.resource.findUnique({ where: { id: resourceId } });
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found.' });
    }

    if (resource.ownerId === req.user.id) {
      return res.status(400).json({ error: 'You cannot borrow your own resource.' });
    }

    if (resource.status !== 'AVAILABLE') {
      return res.status(400).json({ error: 'Resource is not available for borrowing.' });
    }

    const borrowRequest = await prisma.borrowRequest.create({
      data: {
        resourceId,
        purpose,
        duration,
        message,
        borrowerId: req.user.id,
        status: 'PENDING'
      },
      include: {
        resource: true,
        borrower: {
          select: { id: true, name: true }
        }
      }
    });

    // Create Notification for resource owner
    await prisma.notification.create({
      data: {
        userId: resource.ownerId,
        type: 'REQUEST',
        title: 'New Borrow Request',
        message: `Student has requested to borrow your item: "${resource.title}".`
      }
    });

    res.status(201).json(borrowRequest);
  } catch (error) {
    console.error('Borrow request creation error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

// Endpoint: Update Request Status (Accept / Reject)
router.patch('/request/:id', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body; // APPROVED, REJECTED
    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }

    const request = await prisma.borrowRequest.findUnique({
      where: { id: req.params.id },
      include: { resource: true }
    });

    if (!request) {
      return res.status(404).json({ error: 'Borrow request not found.' });
    }

    // Only resource owner can approve or reject
    if (request.resource.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized action.' });
    }

    const updatedRequest = await prisma.borrowRequest.update({
      where: { id: req.params.id },
      data: { status }
    });

    // If approved, mark resource as RESERVED
    if (status === 'APPROVED') {
      await prisma.resource.update({
        where: { id: request.resourceId },
        data: { status: 'RESERVED' }
      });
    }

    // Notify borrower
    await prisma.notification.create({
      data: {
        userId: request.borrowerId,
        type: 'REQUEST',
        title: `Request ${status.toLowerCase()}`,
        message: `Your request for "${request.resource.title}" was ${status.toLowerCase()} by the owner.`
      }
    });

    res.json(updatedRequest);
  } catch (error) {
    console.error('Update request status error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

// Endpoint: Action Handlers (Mark as BORROWED / Mark as RETURNED)
router.post('/action/:id', authenticateToken, async (req, res) => {
  try {
    const { action } = req.body; // START, COMPLETE
    if (!['START', 'COMPLETE'].includes(action)) {
      return res.status(400).json({ error: 'Invalid action.' });
    }

    const request = await prisma.borrowRequest.findUnique({
      where: { id: req.params.id },
      include: { resource: true }
    });

    if (!request) {
      return res.status(404).json({ error: 'Borrow request not found.' });
    }

    // Only resource owner can perform these transitions
    if (request.resource.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized action.' });
    }

    if (action === 'START') {
      if (request.status !== 'APPROVED') {
        return res.status(400).json({ error: 'Request is not approved.' });
      }

      await prisma.resource.update({
        where: { id: request.resourceId },
        data: { status: 'BORROWED' }
      });

      await prisma.borrowRequest.update({
        where: { id: req.params.id },
        data: { status: 'BORROWED' }
      });
    } else if (action === 'COMPLETE') {
      await prisma.resource.update({
        where: { id: request.resourceId },
        data: { status: 'AVAILABLE' }
      });

      await prisma.borrowRequest.update({
        where: { id: req.params.id },
        data: { status: 'RETURNED' }
      });

      // Increase trust score for successful borrow
      await prisma.user.update({
        where: { id: request.borrowerId },
        data: { trustScore: { increment: 0.1 } }
      });
      await prisma.user.update({
        where: { id: request.resource.ownerId },
        data: { trustScore: { increment: 0.1 } }
      });
    }

    res.json({ success: true, message: `Action ${action} completed successfully.` });
  } catch (error) {
    console.error('Request transition error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

// Endpoint: Fetch User Borrowing History
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const history = await prisma.borrowRequest.findMany({
      where: {
        OR: [
          { borrowerId: req.user.id },
          { resource: { ownerId: req.user.id } }
        ]
      },
      include: {
        resource: {
          include: {
            owner: { select: { id: true, name: true, avatar: true } }
          }
        },
        borrower: { select: { id: true, name: true, avatar: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(history);
  } catch (error) {
    console.error('Fetch history error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

module.exports = router;
