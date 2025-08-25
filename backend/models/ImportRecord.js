const mongoose = require('mongoose');

const importRecordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lcNumber: { type: String, required: true },
  importDate: { type: Date, required: true },
  deliveryDate: { type: Date, required: true },
  costs: {
    lcCost: { type: Number, default: 0 },
    tt: { type: Number, default: 0 },
    freight: { type: Number, default: 0 },
    customs: { type: Number, default: 0 },
    other: { type: Number, default: 0 }
  },
  totalCost: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ImportRecord', importRecordSchema);
