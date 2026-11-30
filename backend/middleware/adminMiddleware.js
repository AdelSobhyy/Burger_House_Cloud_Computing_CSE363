const authMiddleware = require('./authMiddleware');

const adminMiddleware = async (req, res, next) => {
  authMiddleware(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required.' });
    }

    next();
  });
};

module.exports = adminMiddleware;
