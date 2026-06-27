const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { JWT_SECRET } = require('../middleware/auth');
const { authenticateToken } = require('../middleware/auth');

// Endpoint: Registration
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, department, academicYear } = req.body;

    // Input Validation
    if (!email || !password || !name || !department || !academicYear) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    // Email regex validation (e.g., student college email check)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email address format.' });
    }

    // Password strength check (Minimum 8 characters)
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered.' });
    }

    // Hashing password with unique salt
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create User
    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        department,
        academicYear,
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
        trustScore: 5.0,
        isVerified: false,
        badges: '🥉 Helpful Student'
      }
    });

    // Generate JWT
    const token = jwt.sign({ id: newUser.id, email: newUser.email }, JWT_SECRET, {
      algorithm: 'HS256',
      expiresIn: '7d'
    });

    // Secure user response (exclude password)
    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json({ user: userWithoutPassword, token });
  } catch (error) {
    console.error('Registration error details omitted for security.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

// Endpoint: Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      algorithm: 'HS256',
      expiresIn: '7d'
    });

    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword, token });
  } catch (error) {
    console.error('Login error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

// Endpoint: Fetch Profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        resources: true,
        borrowRequests: {
          include: {
            resource: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('Profile fetch error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

// Endpoint: Verify User Identity (OTP/Student ID Upload Mock)
router.post('/verify', authenticateToken, async (req, res) => {
  try {
    const { verificationMethod, details } = req.body;
    if (!verificationMethod) {
      return res.status(400).json({ error: 'Verification method is required.' });
    }

    // Simulating identity verification logic.
    // The user's account is verified, updating their profile attributes.
    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        isVerified: true,
        badges: '🥉 Helpful Student,🥈 Trusted Sharer'
      }
    });

    const { password: _, ...userWithoutPassword } = updatedUser;
    res.json({ success: true, message: 'Identity verified successfully.', user: userWithoutPassword });
  } catch (error) {
    console.error('Verification error details omitted.');
    res.status(500).json({ error: 'Internal Server Error.' });
  }
});

module.exports = router;
