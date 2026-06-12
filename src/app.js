const express      = require('express');
const cors         = require('cors');
const morgan       = require('morgan');

const menuRouter        = require('./routes/menu');
const reservationRouter = require('./routes/reservations');
const healthRouter      = require('./routes/health');

const app = express();

// ── Middleware ────────────────────────────────────────
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

// ── Routes ────────────────────────────────────────────
app.use('/api/health',       healthRouter);
app.use('/api/menu',         menuRouter);
app.use('/api/reservations', reservationRouter);

// ── 404 ───────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ── Error handler ─────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

module.exports = app;