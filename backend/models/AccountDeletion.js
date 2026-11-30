const mongoose = require('mongoose');

const accountDeletionSchema = new mongoose.Schema({
  userEmail: { type: String, required: true },
  reason: { type: String, required: true },
  deletedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AccountDeletion', accountDeletionSchema);
