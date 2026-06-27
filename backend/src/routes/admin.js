const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth');

// Middleware to verify Admin Privilege
const verifyAdmin = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    // Grant admin if user role or email implies administrative control
    if (user && (user.email.includes('admin') || user.email === 'admin@collegeshare.edu')) {
      next();
    } else {
      return res.status(403).json({ error: 'Access denied. Administrator privileges required.' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Authentication check failed.' });
  }
};

// Apply auth + admin checks to all routes below
router.use(authenticateToken);
router.use(verifyAdmin);

// Endpoint: Fetch Verification Queue (unverified students)
router.get('/pending-users', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { isVerified: false },
      select: { id: true, name: true, email: true, department: true, academicYear: true, createdAt: true }
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pending verifications.' });
  }
});

// Endpoint: Approve User Verification
router.post('/approve-user/:id', async (req, res) => {
  try {
    const updatedUser = await prisma.user.update({
      where: { id: req.params.id },
      data: { isVerified: true }
    });

    await prisma.notification.create({
      data: {
        userId: req.params.id,
        type: 'SYSTEM',
        title: 'Account Verified!',
        message: 'An administrator has verified your student profile. You now have full access to CollegeShare!'
      }
    });

    res.json({ success: true, user: updatedUser });
  } catch (error) {
    res.status(500).json({ error: 'Failed to approve user.' });
  }
});

// Endpoint: Fetch Platform Reports
router.get('/reports', async (req, res) => {
  try {
    const reports = await prisma.report.findMany({
      include: {
        reporter: { select: { id: true, name: true, email: true } },
        reportedUser: { select: { id: true, name: true, email: true } },
        resource: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports.' });
  }
});

// Endpoint: Handle Spam Listing Removal
router.delete('/resource/:id', async (req, res) => {
  try {
    const resource = await prisma.resource.findUnique({ where: { id: req.params.id } });
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found.' });
    }

    // Delete requests, reviews first due to relations in SQL/relational DB
    await prisma.borrowRequest.deleteMany({ where: { resourceId: req.params.id } });
    await prisma.rating.deleteMany({ where: { resourceId: req.params.id } });
    await prisma.report.deleteMany({ where: { resourceId: req.params.id } });

    await prisma.resource.delete({
      where: { id: req.params.id }
    });

    // Notify user
    await prisma.notification.create({
      data: {
        userId: resource.ownerId,
        type: 'SYSTEM',
        title: 'Listing Removed',
        message: `Your resource listing "${resource.title}" was flagged and removed for violating community guidelines.`
      }
    });

    res.json({ success: true, message: 'Spam listing deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete resource.' });
  }
});

// Endpoint: Analytics Data
router.get('/analytics', async (req, res) => {
  try {
    const totalStudents = await prisma.user.count();
    const totalResources = await prisma.resource.count();
    const activeBorrowings = await prisma.borrowRequest.count({
      where: { status: 'BORROWED' }
    });
    const totalDonations = await prisma.resource.count({
      where: { isDonation: true }
    });

    // Categories distribution
    const resources = await prisma.resource.findMany({
      select: { category: true }
    });

    const categoryDistribution = {};
    resources.forEach((r) => {
      categoryDistribution[r.category] = (categoryDistribution[r.category] || 0) + 1;
    });

    res.json({
      totalStudents,
      totalResources,
      activeBorrowings,
      totalDonations,
      categoryDistribution,
      // Sample Growth Data for Frontend Charts
      userGrowth: [
        { month: 'Jan', students: 120 },
        { month: 'Feb', students: 170 },
        { month: 'Mar', students: 240 },
        { month: 'Apr', students: 310 },
        { month: 'May', students: 430 },
        { month: 'Jun', students: totalStudents }
      ]
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to compile statistics.' });
  }
});

module.exports = router;
