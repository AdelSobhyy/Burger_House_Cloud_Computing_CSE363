const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Order = require('../models/Order');
const Reservation = require('../models/Reservation');
const Feedback = require('../models/Feedback');
const AccountDeletion = require('../models/AccountDeletion');
const authMiddleware = require('../middleware/authMiddleware');
const config = require('../config');
const {
  normalizeText,
  validateSignupInput,
  validateProfileUpdateInput
} = require('../utils/validation');

//Register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const validationError = validateSignupInput({ name, email, password });
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name: normalizeText(name),
      email: normalizeText(email).toLowerCase(),
      password: hashedPassword
    });
    await user.save();

    res.status(201).json({ message: 'User registered successfully.' });
  } catch (err) {
    console.error('Signup failed:', err.message);
    res.status(500).json({ error: 'Signup failed.' });
  }
});


//Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const normalizedEmail = normalizeText(email).toLowerCase();
    const normalizedPassword = normalizeText(password);

    if (!normalizedEmail || !normalizedPassword) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    user.isLoggedIn = true;
    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign(
      { id: user._id, name: user.name || user.email, email: user.email, role: user.role },
      config.jwtSecret,
      { expiresIn: '1h' }
    );

    res.json({ token, role: user.role });
  } catch (err) {
    res.status(500).json({ error: 'Login failed.' });
  }
});

// Logout
router.post('/logout', async (req, res) => {
  const { email } = req.body;

  try {
    await User.findOneAndUpdate({ email }, { isLoggedIn: false });
    res.json({ message: 'Logged out successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Logout failed.' });
  }
});

router.get('/me', authMiddleware, async (req, res) => {
  res.json({
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
    lastLogin: req.user.lastLogin
  });
});

router.put('/me', authMiddleware, async (req, res) => {
  const { name, email, currentPassword, newPassword } = req.body;

  try {
    if (!currentPassword) {
      return res.status(400).json({ error: 'Current password is required.' });
    }

    const validationError = validateProfileUpdateInput({
      name,
      email,
      newPassword
    });
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const passwordMatches = await bcrypt.compare(currentPassword, req.user.password);
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    if (email && email !== req.user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser && existingUser._id.toString() !== req.user._id.toString()) {
        return res.status(400).json({ error: 'That email is already in use.' });
      }

      req.user.email = normalizeText(email).toLowerCase();
    }

    if (typeof name === 'string' && normalizeText(name)) {
      req.user.name = normalizeText(name);
    }

    if (newPassword) {
      req.user.password = await bcrypt.hash(newPassword, 10);
    }

    await req.user.save();

    const token = jwt.sign(
      { id: req.user._id, name: req.user.name || req.user.email, email: req.user.email, role: req.user.role },
      config.jwtSecret,
      { expiresIn: '1h' }
    );

    res.json({
      message: 'Profile updated successfully.',
      token,
      user: {
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        lastLogin: req.user.lastLogin
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

router.delete('/me', authMiddleware, async (req, res) => {
  const { password, reason } = req.body;

  try {
    if (!normalizeText(password) || !normalizeText(reason)) {
      return res.status(400).json({ error: 'Password and deletion reason are required.' });
    }

    if (normalizeText(reason).length < 5) {
      return res.status(400).json({ error: 'Deletion reason must be at least 5 characters long.' });
    }

    const passwordMatches = await bcrypt.compare(password, req.user.password);
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Password is incorrect.' });
    }

    await AccountDeletion.create({
      userEmail: req.user.email,
      reason: normalizeText(reason)
    });

    await Promise.all([
      Order.deleteMany({ userId: req.user._id }),
      Reservation.deleteMany({ userId: req.user._id }),
      Feedback.deleteMany({ userId: req.user._id }),
      User.findByIdAndDelete(req.user._id)
    ]);

    res.json({ message: 'Account deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete account.' });
  }
});

module.exports = router;
