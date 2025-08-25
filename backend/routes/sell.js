const express = require("express");
const router = express.Router();
const Sell = require("../models/Sell");
const ImportRecord = require("../models/ImportRecord");
const Inventory = require("../models/Inventory");
const jwt = require("jsonwebtoken");

// 🔹 Middleware to verify token
function authMiddleware(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// ✅ Create sell record
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { lcNumber, buyerName, rate, quantity, variety, productName, notes } =
      req.body;

    // ✅ Validate required fields
    if (
      !lcNumber ||
      !buyerName ||
      !rate ||
      !quantity ||
      !variety ||
      !productName
    ) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (rate <= 0 || quantity <= 0) {
      return res
        .status(400)
        .json({ error: "Rate and Quantity must be greater than 0" });
    }

    // ✅ Find inventory item with matching LC Number and Category/Variety
    const inventoryItem = await Inventory.findOne({
      userId: req.user.id,
      lcNumber: lcNumber,
      category: variety, // Using category as variety
    })

    if (!inventoryItem) {
      return res.status(400).json({
        error: "No inventory found for this LC Number and Variety",
      });
    }

    // ✅ Check if sufficient quantity is available
    if (inventoryItem.remaining < quantity) {
      return res.status(400).json({
        error: `Insufficient quantity. Only ${inventoryItem.remaining} units available`,
      });
    }

    // ✅ Calculate amounts
    const totalAmount = rate * quantity;
    const costPrice = inventoryItem.unitPrice * quantity;
    const profitLoss = totalAmount - costPrice;

    // ✅ Create sell record
    const sellRecord = await Sell.create(
      [
        {
          userId: req.user.id,
          inventoryId: inventoryItem._id,
          lcNumber,
          buyerName,
          rate,
          quantity,
          totalAmount,
          profitLoss,
          variety,
          productName,
          notes,
          sellDate: new Date(),
        },
      ]
    );

    // ✅ Update inventory quantities
    const newSold = inventoryItem.sold + quantity;
    const newRemaining = inventoryItem.remaining - quantity;

    await Inventory.findByIdAndUpdate(
      inventoryItem._id,
      {
        sold: newSold,
        remaining: newRemaining,
      }
    );

    res.status(201).json(sellRecord[0]);
  } catch (err) {
    console.error("Sell creation error:", err);
    res.status(500).json({ error: "Failed to create sell record" });
  }
});

// ✅ Get all sell records for user
router.get("/:userId", authMiddleware, async (req, res) => {
  try {
    // Check if user is accessing their own records
    if (req.params.userId !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    const records = await Sell.find({ userId: req.params.userId }).sort({
      sellDate: -1,
    });
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch sell records" });
  }
});

// ✅ Get sell record by ID
router.get("/record/:id", authMiddleware, async (req, res) => {
  try {
    const record = await Sell.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ error: "Record not found" });
    }

    // Check if user owns this record
    if (record.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    res.json(record);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch sell record" });
  }
});

// ✅ Update sell record
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const record = await Sell.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ error: "Record not found" });
    }

    // Check if user owns this record
    if (record.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    const updatedRecord = await Sell.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedRecord);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update sell record" });
  }
});

// ✅ Delete sell record
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const record = await Sell.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ error: "Record not found" });
    }

    // Check if user owns this record
    if (record.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    await Sell.findByIdAndDelete(req.params.id);
    res.json({ message: "Sell record deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete sell record" });
  }
});

// ✅ Get sell records by LC Number
router.get("/lc/:lcNumber", authMiddleware, async (req, res) => {
  try {
    const records = await Sell.find({
      userId: req.user.id,
      lcNumber: req.params.lcNumber,
    }).sort({ sellDate: -1 });

    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch sell records" });
  }
});

module.exports = router;
