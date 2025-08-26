const express = require("express");
const router = express.Router();
const Inventory = require("../models/Inventory");
const ImportRecord = require("../models/ImportRecord");
const Sell = require("../models/Sell");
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

// ✅ Create inventory item
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      userId,
      itemName,
      category,
      sku,
      totalQuantity,
      sold,
      unitPrice,
      notes,
      lcNumber,
    } = req.body;

    // ✅ Validate required fields
    if (!itemName || !totalQuantity || !unitPrice || !userId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // ✅ If LC Number provided, check if it exists for that user
    let importId = null;
    if (lcNumber) {
      const importRecord = await ImportRecord.findOne({ userId, lcNumber });
      if (!importRecord) {
        return res.status(400).json({ error: "LC Number not found" });
      }
      importId = importRecord._id;
    }

    // ✅ Ensure sold does not exceed total quantity
    const safeSold = sold > totalQuantity ? totalQuantity : sold;
    const remaining = totalQuantity - safeSold;

    // ✅ Calculate total value
    const totalValue = totalQuantity * unitPrice;

    // ✅ Create inventory item
    const item = await Inventory.create({
      userId,
      itemName,
      category: category || "General",
      sku: sku || "",
      totalQuantity, // store as original quantity
      sold: safeSold,
      remaining,
      unitPrice,
      totalValue,
      notes: notes || "",
      lcNumber: lcNumber || "",
      importId,
      addedDate: new Date(),
    });

    // ✅ If sold quantity > 0, create a sell record
    if (safeSold > 0) {
      try {
        // Calculate sell details
        const totalAmount = safeSold * unitPrice;
        const profitLoss = 0; // No profit/loss for initial inventory sales
        
        await Sell.create({
          userId,
          inventoryId: item._id,
          lcNumber: lcNumber || "",
          buyerName: "Initial Inventory Sale",
          rate: unitPrice,
          quantity: safeSold,
          totalAmount,
          profitLoss,
          variety: category || "General",
          productName: itemName,
          notes: "Auto-created from inventory initialization",
          sellDate: new Date(),
        });
      } catch (sellError) {
        console.error("Failed to create sell record:", sellError);
        // Don't fail the inventory creation if sell record fails
      }
    }

    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create inventory item" });
  }
});

// ✅ Get all inventory items for a user
router.get("/:userId", async (req, res) => {
  try {
    const items = await Inventory.find({ userId: req.params.userId }).sort({
      createdAt: -1,
    });
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch inventory items" });
  }
});

// ✅ Get single inventory item by ID
router.get("/item/:id", async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: "Inventory item not found" });
    }
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch inventory item" });
  }
});

// ✅ Update inventory item
router.put("/:id", async (req, res) => {
  try {
    const {
      itemName,
      category,
      sku,
      totalQuantity,
      sold,
      unitPrice,
      notes,
      lcNumber,
    } = req.body;

    // Find the existing item
    const existingItem = await Inventory.findById(req.params.id);
    if (!existingItem) {
      return res.status(404).json({ error: "Inventory item not found" });
    }

    // ✅ If LC Number provided, check if it exists for that user
    let importId = existingItem.importId;
    if (lcNumber && lcNumber !== existingItem.lcNumber) {
      const importRecord = await ImportRecord.findOne({ 
        userId: existingItem.userId, 
        lcNumber 
      });
      if (!importRecord) {
        return res.status(400).json({ error: "LC Number not found" });
      }
      importId = importRecord._id;
    }

    // ✅ Ensure sold does not exceed total quantity
    const safeSold = sold > totalQuantity ? totalQuantity : sold;
    const remaining = totalQuantity - safeSold;

    // ✅ Calculate total value
    const totalValue = totalQuantity * unitPrice;

    const updatedItem = await Inventory.findByIdAndUpdate(
      req.params.id,
      {
        itemName,
        category: category || "General",
        sku: sku || "",
        totalQuantity,
        sold: safeSold,
        remaining,
        unitPrice,
        totalValue,
        notes: notes || "",
        lcNumber: lcNumber || "",
        importId,
      },
      { new: true, runValidators: true }
    );

    res.json(updatedItem);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update inventory item" });
  }
});

// ✅ Delete inventory item
router.delete("/:id", async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: "Inventory item not found" });
    }

    await Inventory.findByIdAndDelete(req.params.id);
    res.json({ message: "Inventory item deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete inventory item" });
  }
});

// ✅ Get inventory items by LC Number
router.get("/lc/:userId/:lcNumber", async (req, res) => {
  try {
    const { userId, lcNumber } = req.params;
    const items = await Inventory.find({ userId, lcNumber }).sort({
      createdAt: -1,
    });
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch inventory items" });
  }
});

// ✅ Get inventory items by category
router.get("/category/:userId/:category", async (req, res) => {
  try {
    const { userId, category } = req.params;
    const items = await Inventory.find({ userId, category }).sort({
      createdAt: -1,
    });
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch inventory items" });
  }
});

// ✅ Get all categories for a user
router.get("/categories/:userId", async (req, res) => {
  try {
    const categories = await Inventory.distinct("category", { 
      userId: req.params.userId 
    });
    res.json(categories.filter(cat => cat && cat.trim() !== ""));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

module.exports = router;