const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    year: { type: Number, required: true },
    month: { type: Number, required: true, min: 1, max: 12 },
    category: { type: String, required: true }, // an expense category, or "Overall"
    limit: { type: Number, required: true, min: 1, max: 1e9 },
  },
  { timestamps: true }
);

// One budget per user / month / category
budgetSchema.index({ user: 1, year: 1, month: 1, category: 1 }, { unique: true });

module.exports = mongoose.model('Budget', budgetSchema);
