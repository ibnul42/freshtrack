const mongoose = require("mongoose");

const InventorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    itemName: { type: String, required: true },
    category: { type: String, default: "General" },
    sku: { type: String, default: "" },

    // Updated fields
    totalQuantity: { type: Number, required: true, min: 0 },
    sold: { type: Number, default: 0, min: 0 },
    remaining: { type: Number, required: true, min: 0 },

    unitPrice: { type: Number, required: true, min: 0 },
    totalValue: { type: Number, required: true },

    notes: { type: String, default: "" },
    lcNumber: { type: String, default: "" },

    importId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportRecord",
      default: null,
    },

    addedDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Inventory", InventorySchema);
