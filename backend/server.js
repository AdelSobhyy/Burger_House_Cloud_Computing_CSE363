const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const config = require('./config');

const authRoutes = require('./routes/auth');
const reservationRoutes = require('./routes/reservation');
const feedbackRoutes = require('./routes/feedback');
const orderRoutes = require('./routes/order');
const adminRoutes = require('./routes/admin');
const authMiddleware = require('./middleware/authMiddleware');
const User = require('./models/User');

const app = express();
app.use(cors());
app.use(express.json());

//Connect to MongoDB
mongoose.connect(config.mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(async () => {
  console.log('Connected to MongoDB');

  const existingAdmin = await User.findOne({ email: config.adminEmail });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(config.adminPassword, 10);
    await User.create({
      name: config.adminName,
      email: config.adminEmail,
      password: hashedPassword,
      role: 'admin'
    });
    console.log(`Admin user created: ${config.adminEmail}`);
  } else if (existingAdmin.role !== 'admin') {
    existingAdmin.role = 'admin';
    if (!existingAdmin.name) {
      existingAdmin.name = config.adminName;
    }
    await existingAdmin.save();
    console.log(`Admin role restored for: ${config.adminEmail}`);
  } else if (!existingAdmin.name) {
    existingAdmin.name = config.adminName;
    await existingAdmin.save();
  }

  app.listen(config.port, () => {
    console.log(`Server is running on http://localhost:${config.port}`);
  });
})
.catch((err) => {
  console.error('MongoDB connection error:', err);
});

app.get('/healthz', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'unavailable' });
});

// Routes
app.use('/auth', authRoutes);
app.use('/reservation', reservationRoutes);
app.use('/feedback', feedbackRoutes);
app.use('/order', orderRoutes);
app.use('/admin', adminRoutes);


app.get('/protected', authMiddleware, (req, res) => {
  res.json({
    message: 'Protected route accessed successfully!',
    user: {
      id: req.user._id,
      email: req.user.email,
      lastLogin: req.user.lastLogin
    }
  });
});
