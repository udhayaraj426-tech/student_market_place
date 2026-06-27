const express = require('express');
const http = require('http');
const cors = require('cors');
const { initSocket } = require('./socket');

// Routers
const authRouter = require('./routes/auth');
const resourcesRouter = require('./routes/resources');
const borrowRouter = require('./routes/borrow');
const exchangeRouter = require('./routes/exchange');
const donationsRouter = require('./routes/donations');
const chatRouter = require('./routes/chat');
const ratingsRouter = require('./routes/ratings');
const notificationsRouter = require('./routes/notifications');
const adminRouter = require('./routes/admin');

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
initSocket(server);

// Middlewares
app.use(cors({
  origin: '*', // Allow all origins for student network prototyping
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Routes Mount points
app.use('/api/auth', authRouter);
app.use('/api/resources', resourcesRouter);
app.use('/api/borrow', borrowRouter);
app.use('/api/exchange', exchangeRouter);
app.use('/api/donations', donationsRouter);
app.use('/api/chat', chatRouter);
app.use('/api/ratings', ratingsRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/admin', adminRouter);

// Global Error Handler (Hiding stack traces from users)
app.use((err, req, res, next) => {
  console.error('System error captured.');
  res.status(500).json({ error: 'Something went wrong inside the server.' });
});

const PORT = process.env.PORT || 5000;
const HOST = '127.0.0.1'; // MUST listen on localhost/127.0.0.1 for security compliance

server.listen(PORT, HOST, () => {
  console.log(`CollegeShare backend running at http://${HOST}:${PORT}`);
});
