const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth');

// Endpoint: Propose a Swap
router.post('/propose', authenticateToken, async (req, res) => {
  try {
    const { offeredResourceId, targetResourceId } = req.body;

    if (!offeredResourceId || !targetResourceId) {
      return res.status(400).json({ error: 'Offered resource and target resource are required.' });
    }

    // Verify ownership of the offering resource
    const offeredResource = await prisma.resource.findUnique({ where: { id: offeredResourceId } });
    if (!offeredResource || offeredResource.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'You do not own the offered resource.' });
    }

    const targetResource = await prisma.resource.findUnique({ where: { id: targetResourceId } });
    if (!targetResource) {
      return res.status(404).json({ error: 'Target resource not found.' });
    }

    if (targetResource.status !== 'AVAILABLE') {
      return res.status(400).json({ error: 'Target resource is not available for exchange.' });
    }

    const existingExchange = await prisma.exchange.findFirst({
      where: {
        offeredResourceId,
        targetResourceId,
        status: 'PENDING'
      }
    });

    if (existingExchange) {
      return res.status(400).json({ error: 'Exchange proposal already exists.' });
    }

    const exchange = await prisma.exchange.create({
      data: {
        offeredResourceId,
        targetResourceId,
        status: 'PENDING'
      },
      include: {
        offeredResource: true,
        targetResource: true
      }
    });

    // Notify the target resource owner
    await prisma.notification.create({
      data: {
        userId: targetResource.ownerId,
        type: 'REQUEST',
        title: 'New Exchange Proposal',
        message: `Student proposed swapping their "${offeredResource.title}" for your "${targetResource.title}".`
      }
    });

    res.status(201).json(exchange);
  } catch (error) {
    console.error('Exchange proposal creation error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

// Endpoint: List All Swap Requests Received/Sent
router.get('/my-proposals', authenticateToken, async (req, res) => {
  try {
    const proposals = await prisma.exchange.findMany({
      where: {
        OR: [
          { offeredResource: { ownerId: req.user.id } },
          { targetResource: { ownerId: req.user.id } }
        ]
      },
      include: {
        offeredResource: {
          include: { owner: { select: { id: true, name: true, avatar: true } } }
        },
        targetResource: {
          include: { owner: { select: { id: true, name: true, avatar: true } } }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(proposals);
  } catch (error) {
    console.error('Fetch swap proposals error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

// Endpoint: Update Swap Request Status (Accept / Reject / Complete)
router.patch('/action/:id', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body; // APPROVED, REJECTED, COMPLETED
    if (!['APPROVED', 'REJECTED', 'COMPLETED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }

    const exchange = await prisma.exchange.findUnique({
      where: { id: req.params.id },
      include: {
        offeredResource: true,
        targetResource: true
      }
    });

    if (!exchange) {
      return res.status(404).json({ error: 'Exchange proposal not found.' });
    }

    // Only target resource owner can approve or reject
    if (status === 'APPROVED' || status === 'REJECTED') {
      if (exchange.targetResource.ownerId !== req.user.id) {
        return res.status(403).json({ error: 'Unauthorized action.' });
      }
    }

    // Both parties can mark as completed once approved
    if (status === 'COMPLETED') {
      if (exchange.offeredResource.ownerId !== req.user.id && exchange.targetResource.ownerId !== req.user.id) {
        return res.status(403).json({ error: 'Unauthorized action.' });
      }
      if (exchange.status !== 'APPROVED') {
        return res.status(400).json({ error: 'Exchange is not approved yet.' });
      }
    }

    const updatedExchange = await prisma.exchange.update({
      where: { id: req.params.id },
      data: { status }
    });

    if (status === 'APPROVED') {
      // Mark both resources as RESERVED
      await prisma.resource.update({
        where: { id: exchange.offeredResourceId },
        data: { status: 'RESERVED' }
      });
      await prisma.resource.update({
        where: { id: exchange.targetResourceId },
        data: { status: 'RESERVED' }
      });

      // Notify proposer
      await prisma.notification.create({
        data: {
          userId: exchange.offeredResource.ownerId,
          type: 'REQUEST',
          title: 'Exchange Approved',
          message: `Your exchange proposal for "${exchange.targetResource.title}" was approved.`
        }
      });
    } else if (status === 'REJECTED') {
      // Notify proposer
      await prisma.notification.create({
        data: {
          userId: exchange.offeredResource.ownerId,
          type: 'REQUEST',
          title: 'Exchange Proposal Rejected',
          message: `Your exchange proposal for "${exchange.targetResource.title}" was declined.`
        }
      });
    } else if (status === 'COMPLETED') {
      // Swap ownership and make available again
      await prisma.resource.update({
        where: { id: exchange.offeredResourceId },
        data: { ownerId: exchange.targetResource.ownerId, status: 'AVAILABLE' }
      });
      await prisma.resource.update({
        where: { id: exchange.targetResourceId },
        data: { ownerId: exchange.offeredResource.ownerId, status: 'AVAILABLE' }
      });

      // Increase trust scores
      await prisma.user.update({
        where: { id: exchange.offeredResource.ownerId },
        data: { trustScore: { increment: 0.2 } }
      });
      await prisma.user.update({
        where: { id: exchange.targetResource.ownerId },
        data: { trustScore: { increment: 0.2 } }
      });

      // Notify both parties
      await prisma.notification.create({
        data: {
          userId: exchange.offeredResource.ownerId,
          type: 'REQUEST',
          title: 'Exchange Completed',
          message: `Swap of "${exchange.offeredResource.title}" with "${exchange.targetResource.title}" has been completed.`
        }
      });
      await prisma.notification.create({
        data: {
          userId: exchange.targetResource.ownerId,
          type: 'REQUEST',
          title: 'Exchange Completed',
          message: `Swap of "${exchange.targetResource.title}" with "${exchange.offeredResource.title}" has been completed.`
        }
      });
    }

    res.json(updatedExchange);
  } catch (error) {
    console.error('Exchange status patch error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

module.exports = router;
