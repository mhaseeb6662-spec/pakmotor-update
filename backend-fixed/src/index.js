const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

// .env file root folder mein hai - explicitly path do
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const connectDB = require('./config/database');

const app = express();

// ─── MIDDLEWARE ─────────────────────────────────────────────────────────────
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── DEBUG: Har request log karo (password hide karo) ───────────────────────
app.use((req, res, next) => {
  const safeBody = { ...req.body };
  if (safeBody.password) safeBody.password = '***';
  if (safeBody.otp) safeBody.otp = '***';
  console.log(`📨 ${req.method} ${req.path}`, Object.keys(safeBody).length ? safeBody : '');
  next();
});

// ─── DATABASE ────────────────────────────────────────────────────────────────
connectDB();

// ─── ROUTES ──────────────────────────────────────────────────────────────────
app.use('/api/auth',      require('./routes/auth.routes'));
app.use('/api/persons',   require('./routes/person.routes'));
app.use('/api/companies', require('./routes/company.routes'));
app.use('/api/models',    require('./routes/model.routes'));
app.use('/api/purchases', require('./routes/purchase.routes'));
app.use('/api/sales',     require('./routes/sale.routes'));
app.use('/api/payment',   require('./routes/payment.routes'));

// ─── HEALTH CHECK ────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Pak Motors Backend API chal raha hai ✅',
    mongodb: require('mongoose').connection.readyState === 1 ? '✅ Connected' : '❌ Disconnected',
    env: {
      port: process.env.PORT,
      mongoUri: process.env.MONGODB_URI ? '✅ Set' : '❌ NOT SET',
      jwtSecret: process.env.JWT_SECRET ? '✅ Set' : '❌ NOT SET',
    }
  });
});

// ─── 404 HANDLER ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route nahi mili: ${req.method} ${req.path}`, data: null });
});

// ─── ERROR HANDLER ───────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.stack);
  res.status(500).json({ success: false, message: 'Server error', data: err.message });
});

// ─── START ───────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚗 Pak Motors Backend Port ${PORT} par chal raha hai`);
  console.log(`📦 MongoDB URI: ${process.env.MONGODB_URI || '❌ .env se nahi mili!'}`);
  console.log(`🔐 JWT Secret: ${process.env.JWT_SECRET ? '✅ Set hai' : '❌ Set nahi!'}`);
  console.log(`🌐 URL: http://localhost:${PORT}\n`);
});
