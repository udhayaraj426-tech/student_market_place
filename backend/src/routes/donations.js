const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth');

// Endpoint: List All Donations
router.get('/', async (req, res) => {
  try {
    const donations = await prisma.resource.findMany({
      where: {
        isDonation: true,
        status: 'AVAILABLE'
      },
      include: {
        owner: {
          select: { id: true, name: true, trustScore: true, badges: true, avatar: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(donations);
  } catch (error) {
    console.error('Fetch donations error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

// Endpoint: Mark Resource as Donated
router.post('/claim/:id', authenticateToken, async (req, res) => {
  try {
    const resource = await prisma.resource.findUnique({ where: { id: req.params.id } });
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found.' });
    }

    if (!resource.isDonation) {
      return res.status(400).json({ error: 'Resource is not listed for donation.' });
    }

    if (resource.status === 'DONATED') {
      return res.status(400).json({ error: 'Resource has already been claimed.' });
    }

    // Owner marks it as claimed by a user, or any user claims it
    const updatedResource = await prisma.resource.update({
      where: { id: req.params.id },
      data: { status: 'DONATED' }
    });

    // Award badges/score increment to donor
    await prisma.user.update({
      where: { id: resource.ownerId },
      data: {
        trustScore: { increment: 0.3 }
      }
    });

    // Notify donor that their item was claimed
    await prisma.notification.create({
      data: {
        userId: resource.ownerId,
        type: 'DONATION',
        title: 'Resource Claimed',
        message: `Your donated resource "${resource.title}" was claimed by a student! Thank you for supporting the campus community.`
      }
    });

    res.json({ success: true, message: 'Resource claimed successfully.', resource: updatedResource });
  } catch (error) {
    console.error('Claim donation error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

module.exports = router;
