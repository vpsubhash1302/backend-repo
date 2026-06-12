const express = require('express');
const { body, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const router  = express.Router();

// In-memory store (replace with DB in production)
const reservations = [];

const validateReservation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('date').isDate().withMessage('Valid date required (YYYY-MM-DD)'),
  body('time').matches(/^\d{2}:\d{2}$/).withMessage('Valid time required (HH:MM)'),
  body('guests')
    .isInt({ min: 1, max: 20 })
    .withMessage('Guests must be between 1 and 20'),
  body('phone').optional().trim(),
  body('notes').optional().trim().isLength({ max: 500 }),
];

/**
 * POST /api/reservations
 */
router.post('/', validateReservation, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  const { name, email, phone, date, time, guests, notes } = req.body;

  const reservation = {
    id:        uuidv4(),
    name,
    email,
    phone:     phone || null,
    date,
    time,
    guests:    parseInt(guests, 10),
    notes:     notes || null,
    status:    'confirmed',
    createdAt: new Date().toISOString(),
  };

  reservations.push(reservation);

  console.log(`📅 New reservation: ${name} — ${date} ${time} (${guests} guests)`);

  res.status(201).json({
    message: 'Reservation confirmed',
    reservation,
  });
});

/**
 * GET /api/reservations
 * Admin endpoint — list all reservations
 */
router.get('/', (req, res) => {
  const { date } = req.query;
  const filtered = date
    ? reservations.filter(r => r.date === date)
    : reservations;
  res.json(filtered);
});

/**
 * GET /api/reservations/:id
 */
router.get('/:id', (req, res) => {
  const r = reservations.find(r => r.id === req.params.id);
  if (!r) return res.status(404).json({ error: 'Reservation not found' });
  res.json(r);
});

/**
 * DELETE /api/reservations/:id
 * Cancel a reservation
 */
router.delete('/:id', (req, res) => {
  const idx = reservations.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Reservation not found' });
  reservations[idx].status = 'cancelled';
  res.json({ message: 'Reservation cancelled', reservation: reservations[idx] });
});

module.exports = router;