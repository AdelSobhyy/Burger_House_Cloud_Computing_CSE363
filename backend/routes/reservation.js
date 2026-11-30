const express = require('express');
const router = express.Router();
const Reservation = require('../models/Reservation');
const authMiddleware = require('../middleware/authMiddleware');
const { normalizeText, validateReservationInput } = require('../utils/validation');

router.post('/new', authMiddleware, async (req, res) => {
  try {
    const validationError = validateReservationInput(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const reservation = new Reservation({
      ...req.body,
      name: normalizeText(req.body.name),
      email: normalizeText(req.body.email).toLowerCase(),
      time: normalizeText(req.body.time),
      guests: Number(req.body.guests),
      userId: req.user._id,
      userEmail: req.user.email
    });
    await reservation.save();
    res.status(201).json({ message: 'Reservation saved', reservation });
  } catch (err) {
    res.status(500).json({ error: 'Reservation failed' });
  }
});

router.get('/mine', authMiddleware, async (req, res) => {
  try {
    const reservations = await Reservation.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(reservations);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reservations' });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { name, email, date, time, guests } = req.body;
    const validationError = validateReservationInput({ name, email, date, time, guests });
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const reservation = await Reservation.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      {
        name: normalizeText(name),
        email: normalizeText(email).toLowerCase(),
        date,
        time: normalizeText(time),
        guests: Number(guests)
      },
      { new: true }
    );

    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }

    res.json({ message: 'Reservation updated successfully', reservation });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update reservation' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const reservation = await Reservation.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }

    res.json({ message: 'Reservation deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete reservation' });
  }
});

module.exports = router;
