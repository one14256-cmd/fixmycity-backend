const express = require('express'); // Express راوړو
const path = require('path');
const cors = require('cors');
const crypto = require('crypto');

const dotenv = require('dotenv'); // د .env لوستونکی
const authRoutes = require('./routes/authRoutes'); // د ثبت/لاګین پتې
const issueRoutes = require('./routes/issueRoutes'); // د راپور پتې
const userRoutes = require('./routes/userRoutes'); // د کارونکي پتې
const adminRoutes = require('./routes/adminRoutes'); // د اډمین پتې
const categoryRoutes = require('./routes/categoryRoutes'); // د کټګورۍ پتې

dotenv.config(); // .env ولولئ

const app = express(); // اپلیکیشن جوړ کړئ

app.use(cors());
app.use(express.json()); // JSON ډاټا ولولئ
app.use(express.urlencoded({ extended: true })); // د فورم ډاټا ولولئ

// Basic request logging (method, path, status, duration).
app.use((req, res, next) => {
  const reqId = crypto.randomUUID();
  const start = Date.now();

  req.id = reqId;
  res.setHeader('x-request-id', reqId);

  res.on('finish', () => {
    const ms = Date.now() - start;
    const level = res.statusCode >= 500 ? 'ERROR' : res.statusCode >= 400 ? 'WARN' : 'INFO';
    console.log(
      `[${level}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms}ms) reqId=${reqId}`
    );
  });

  next();
});

// Serve uploaded media publicly
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ټولې پتې (Routes) ثبت کړئ
app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/categories', categoryRoutes);

// کور پته (/) ازموینه
app.get('/', (req, res) => {
  res.json({ message: '✅ Fix My City Backend is running' });
});

// که کومه پته ونه موندل شوه، 404 خطا ورکړه
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });

});

// Centralized error handler (logs stack + request context).
app.use((err, req, res, next) => {
  const status = err?.statusCode || err?.status || 500;
  const reqId = req?.id;
  console.error(
    `[ERROR] ${req?.method} ${req?.originalUrl} reqId=${reqId} status=${status}\n`,
    err
  );
  if (res.headersSent) return next(err);
  res.status(status).json({
    message: status >= 500 ? 'Server error' : err.message || 'Request error',
    reqId,
  });
});

module.exports = app; // اپلیکیشن صادروو
