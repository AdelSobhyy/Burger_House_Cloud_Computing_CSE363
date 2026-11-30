const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const authMiddleware = require('../middleware/authMiddleware');
const { normalizeText, validateFeedbackInput } = require('../utils/validation');

router.post('/new', authMiddleware, async (req, res) => {
  try {
    const validationError = validateFeedbackInput(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const feedback = new Feedback({
      ...req.body,
      name: normalizeText(req.body.name),
      email: normalizeText(req.body.email).toLowerCase(),
      message: normalizeText(req.body.message),
      rating: Number(req.body.rating),
      userId: req.user._id,
      userEmail: req.user.email
    });
    await feedback.save();
    res.status(201).json({ message: 'Feedback saved', feedback });
  } catch (err) {
    res.status(500).json({ error: 'Feedback failed' });
  }
});

router.get('/mine', authMiddleware, async (req, res) => {
  try {
    const feedback = await Feedback.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(feedback);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch feedback' });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { name, email, message, rating } = req.body;
    const validationError = validateFeedbackInput({ name, email, message, rating });
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const feedback = await Feedback.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      {
        name: normalizeText(name),
        email: normalizeText(email).toLowerCase(),
        message: normalizeText(message),
        rating: Number(rating)
      },
      { new: true }
    );

    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found' });
    }

    res.json({ message: 'Feedback updated successfully', feedback });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update feedback' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const feedback = await Feedback.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found' });
    }

    res.json({ message: 'Feedback deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete feedback' });
  }
});

module.exports = router;
