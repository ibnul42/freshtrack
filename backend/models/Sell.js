const mongoose = require("mongoose");

const SellSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  lcNumber: {
    type: String,
    required: true,
  },
  buyerName: {
    type: String,
    required: true,
  },
  rate: {
    type: Number,
    required: true,
    min: 0,
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0,
  },
  profitLoss: {
    type: Number,
    required: true,
  },
  variety: {
    type: String,
    required: true,
  },
  productName: {
    type: String,
    required: true,
  },
  notes: {
    type: String,
    default: "",
  },
  sellDate: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model("Sell", SellSchema);