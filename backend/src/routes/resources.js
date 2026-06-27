const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth');

// Secure File Upload Config on E: Drive
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const randomName = crypto.randomBytes(16).toString('hex');
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${randomName}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.pdf'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      return cb(new Error('Invalid file type. Only PNG, JPG, JPEG, GIF, and PDF allowed.'));
    }
    cb(null, true);
  }
});

// Endpoint: Upload / Create Resource
router.post('/', authenticateToken, upload.single('imageFile'), async (req, res) => {
  try {
    const { title, description, category, condition, availabilityPeriod, isDonation, isPassDown, lookingFor } = req.body;

    // Input Validation
    if (!title || !description || !category || !condition || !availabilityPeriod) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }

    let imageUrl = null;
    if (req.file) {
      // Store relative path to access the file
      imageUrl = `/uploads/${req.file.filename}`;
    } else if (req.body.imageUrl) {
      // Allow base64 or external fallback
      imageUrl = req.body.imageUrl;
    }

    const resource = await prisma.resource.create({
      data: {
        title,
        description,
        category: category.toUpperCase(),
        condition: condition.toUpperCase(),
        availabilityPeriod,
        isDonation: isDonation === 'true' || isDonation === true,
        isPassDown: isPassDown === 'true' || isPassDown === true,
        lookingFor: lookingFor || null,
        image: imageUrl,
        ownerId: req.user.id
      },
      include: {
        owner: {
          select: { id: true, name: true, trustScore: true, badges: true, avatar: true }
        }
      }
    });

    res.status(201).json(resource);
  } catch (error) {
    console.error('Resource upload error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

// Endpoint: List Resources with Search, Filters, and Pagination
router.get('/', async (req, res) => {
  try {
    const { search, category, condition, status, isDonation, isPassDown } = req.query;

    const whereClause = {};

    if (search) {
      whereClause.OR = [
        { title: { contains: search } },
        { description: { contains: search } }
      ];
    }

    if (category) {
      whereClause.category = category.toUpperCase();
    }

    if (condition) {
      whereClause.condition = condition.toUpperCase();
    }

    if (status) {
      whereClause.status = status.toUpperCase();
    }

    if (isDonation !== undefined) {
      whereClause.isDonation = isDonation === 'true' || isDonation === true;
    }

    if (isPassDown !== undefined) {
      whereClause.isPassDown = isPassDown === 'true' || isPassDown === true;
    }

    const resources = await prisma.resource.findMany({
      where: whereClause,
      include: {
        owner: {
          select: { id: true, name: true, trustScore: true, badges: true, avatar: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(resources);
  } catch (error) {
    console.error('Resource fetch error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

// Endpoint: Resource Details
router.get('/:id', async (req, res) => {
  try {
    const resource = await prisma.resource.findUnique({
      where: { id: req.params.id },
      include: {
        owner: {
          select: { id: true, name: true, trustScore: true, badges: true, avatar: true, department: true }
        },
        borrowRequests: {
          include: {
            borrower: {
              select: { id: true, name: true, avatar: true }
            }
          }
        }
      }
    });

    if (!resource) {
      return res.status(404).json({ error: 'Resource not found.' });
    }

    res.json(resource);
  } catch (error) {
    console.error('Resource detail error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

// Endpoint: Serve Uploaded Files Safely
router.get('/uploads/:filename', (req, res) => {
  try {
    const { filename } = req.params;
    // Sanitize filename to prevent Directory Traversal
    const safeFilename = path.basename(filename);
    const filePath = path.join(uploadDir, safeFilename);

    // Verify path boundary
    if (!filePath.startsWith(uploadDir)) {
      return res.status(400).json({ error: 'Invalid path' });
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found.' });
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(filePath);
  } catch (error) {
    res.status(500).json({ error: 'File serving error.' });
  }
});

module.exports = router;
