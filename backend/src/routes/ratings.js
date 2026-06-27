const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth');

// Endpoint: Submit Rating
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { resourceId, revieweeId, quality, cooperation, responsibility, comment } = req.body;

    if (!resourceId || !revieweeId || !quality || !cooperation || !responsibility) {
      return res.status(400).json({ error: 'Missing required parameters.' });
    }

    // Verification check: ensure a completed borrow request or exchange request exists
    const transactionExists = await prisma.borrowRequest.findFirst({
      where: {
        resourceId,
        OR: [
          { borrowerId: req.user.id, resource: { ownerId: revieweeId } },
          { borrowerId: revieweeId, resource: { ownerId: req.user.id } }
        ],
        status: { in: ['RETURNED', 'BORROWED'] }
      }
    });

    if (!transactionExists) {
      return res.status(400).json({ error: 'No completed transaction exists between you and the user for this resource.' });
    }

    const rating = await prisma.rating.create({
      data: {
        resourceId,
        reviewerId: req.user.id,
        revieweeId,
        quality: parseInt(quality),
        cooperation: parseInt(cooperation),
        responsibility: parseInt(responsibility),
        comment
      }
    });

    // Recompute User's average trust score
    const allRatings = await prisma.rating.findMany({
      where: { revieweeId }
    });

    const totalScore = allRatings.reduce((acc, r) => {
      const avg = (r.quality + r.cooperation + r.responsibility) / 3;
      return acc + avg;
    }, 0);

    const newTrustScore = allRatings.length > 0 ? (totalScore / allRatings.length) : 5.0;

    // Update User Trust Score & determine new Badges
    let badge = '🥉 Helpful Student';
    if (newTrustScore >= 4.8) {
      badge = '🏆 Campus Hero';
    } else if (newTrustScore >= 4.5) {
      badge = '🥇 Community Contributor';
    } else if (newTrustScore >= 4.0) {
      badge = '🥈 Trusted Sharer';
    }

    await prisma.user.update({
      where: { id: revieweeId },
      data: {
        trustScore: parseFloat(newTrustScore.toFixed(2)),
        badges: badge
      }
    });

    res.status(201).json(rating);
  } catch (error) {
    console.error('Submit rating error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

module.exports = router;
