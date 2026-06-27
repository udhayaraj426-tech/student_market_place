const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Resolve JWT Secret key securely without hardcoding
function getSecret() {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  
  // Save secret on E: drive inside the backend folder
  const secretPath = path.join(__dirname, '../../jwt_secret.txt');
  try {
    if (fs.existsSync(secretPath)) {
      return fs.readFileSync(secretPath, 'utf-8').trim();
    }
    const key = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(secretPath, key, 'utf-8');
    console.warn("Generating persistent secret inside jwt_secret.txt. Instance-isolated!");
    return key;
  } catch (err) {
    console.warn("Generating ephemeral secret. Instance-isolated!");
    return crypto.randomBytes(32).toString('hex');
  }
}

const JWT_SECRET = getSecret();

module.exports = {
  JWT_SECRET,
  authenticateToken: (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
      // Reject algorithms other than HS256 explicitly
      const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
      req.user = decoded;
      next();
    } catch (err) {
      return res.status(403).json({ error: 'Invalid or expired token.' });
    }
  }
};
