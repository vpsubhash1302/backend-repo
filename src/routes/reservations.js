const express    = require('express');
const { body, validationResult } = require('express-validator');
const Reservation = require('../models/Reservation');
const router     = express.Router();

const validateReservation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('date').isDate().withMessage('Valid date required'),
  body('time').matches(/^\d{2}:\d{2}$/).withMessage('Valid time required'),
  body('guests').isInt({ min: 1, max: 20 }).withMessage('Guests must be 1–20'),
  body('phone').optional().trim(),
  body('notes').optional().trim().isLength({ max: 500 }),
];

// POST /api/reservations
router.post('/', validateReservation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  try {
    const { name, email, phone, date, time, guests, notes } = req.body;

    const reservation = await Reservation.create({
      name, email,
      phone:  phone  || null,
      notes:  notes  || null,
      date, time,
      guests: parseInt(guests),
    });

    console.log(`New reservation: ${name} — ${date} ${time} (${guests} guests)`);
    res.status(201).json({ message: 'Reservation confirmed', reservation });

  } catch (err) {
    console.error('DB error:', err.message);
    res.status(500).json({ error: 'Failed to save reservation' });
  }
});

// GET /api/reservations
router.get('/', async (req, res) => {
  try {
    const { date } = req.query;
    const filter = date ? { date } : {};
    const reservations = await Reservation.find(filter).sort({ date: 1, time: 1 });
    res.json(reservations);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reservations' });
  }
});

// GET /api/reservations/:id
router.get('/:id', async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    res.json(reservation);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reservation' });
  }
});

// DELETE /api/reservations/:id — cancel
router.delete('/:id', async (req, res) => {
  try {
    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled' },
      { new: true }
    );
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    res.json({ message: 'Reservation cancelled', reservation });
  } catch (err) {
    res.status(500).json({ error: 'Failed to cancel reservation' });
  }
});

module.exports = router;