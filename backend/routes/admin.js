const express = require('express');
const router = express.Router();
const adminMiddleware = require('../middleware/adminMiddleware');
const Order = require('../models/Order');
const Reservation = require('../models/Reservation');
const Feedback = require('../models/Feedback');
const User = require('../models/User');
const AccountDeletion = require('../models/AccountDeletion');

router.get('/dashboard', adminMiddleware, async (req, res) => {
  try {
    const [orders, reservations, feedback, users] = await Promise.all([
      Order.find().sort({ createdAt: -1 }),
      Reservation.find().sort({ createdAt: -1 }),
      Feedback.find().sort({ createdAt: -1 }),
      User.find().select('-password').sort({ lastLogin: -1, email: 1 })
    ]);

    res.json({ orders, reservations, feedback, users });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load admin dashboard data.' });
  }
});

router.put('/orders/:id', adminMiddleware, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const update = {};

    if (typeof status === 'string') {
      update.status = status;
    }

    if (typeof notes === 'string') {
      update.notes = notes;
    }

    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });

    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    res.json({ message: 'Order updated successfully.', order });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order.' });
  }
});

router.delete('/orders/:id', adminMiddleware, async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    res.json({ message: 'Order deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete order.' });
  }
});

router.delete('/reservations/:id', adminMiddleware, async (req, res) => {
  try {
    const reservation = await Reservation.findByIdAndDelete(req.params.id);

    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found.' });
    }

    res.json({ message: 'Reservation deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete reservation.' });
  }
});

router.delete('/feedback/:id', adminMiddleware, async (req, res) => {
  try {
    const feedback = await Feedback.findByIdAndDelete(req.params.id);

    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found.' });
    }

    res.json({ message: 'Feedback deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete feedback.' });
  }
});

router.delete('/users/:id', adminMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ error: 'Admin accounts cannot be deleted from the dashboard.' });
    }

    await AccountDeletion.create({
      userEmail: user.email,
      reason: 'Deleted by admin from dashboard.'
    });

    await Promise.all([
      Order.deleteMany({ userId: user._id }),
      Reservation.deleteMany({ userId: user._id }),
      Feedback.deleteMany({ userId: user._id }),
      User.findByIdAndDelete(user._id)
    ]);

    res.json({ message: 'User deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user.' });
  }
});

module.exports = router;
