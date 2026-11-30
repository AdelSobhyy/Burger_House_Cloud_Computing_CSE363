const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const authMiddleware = require('../middleware/authMiddleware');
const {
  normalizeText,
  validateOrderInput,
  calculateOrderTotal
} = require('../utils/validation');

router.post('/new', authMiddleware, async (req, res) => {
  try {
    const { items, total, notes = '' } = req.body;
    const validationError = validateOrderInput({ items, total, notes });
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const userEmail = req.user.email;
    const userId = req.user._id;
    const normalizedItems = items.map((item) => ({
      name: normalizeText(item.name),
      quantity: Number(item.quantity),
      price: Number(item.price)
    }));

    const order = new Order({
      userId,
      userEmail,
      items: normalizedItems,
      total: calculateOrderTotal(normalizedItems),
      notes: normalizeText(notes)
    });
    await order.save();

    res.status(201).json({ message: 'Order placed successfully', order });
  } catch (err) {
    res.status(500).json({ error: 'Order failed' });
  }
});

router.get('/mine', authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { notes = '', status, items, total } = req.body;
    const update = { notes: normalizeText(notes) };

    if (status) {
      update.status = status;
    }

    if (Array.isArray(items)) {
      const validationError = validateOrderInput({ items, total, notes });
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      update.items = items.map((item) => ({
        name: normalizeText(item.name),
        quantity: Number(item.quantity),
        price: Number(item.price)
      }));
      update.total = calculateOrderTotal(update.items);
    } else if (typeof total !== 'undefined') {
      return res.status(400).json({ error: 'Order items are required when updating the total.' });
    }

    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      update,
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ message: 'Order updated successfully', order });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ message: 'Order deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete order' });
  }
});

module.exports = router;
