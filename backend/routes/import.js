const express = require("express");
const router = express.Router();
const ImportRecord = require("../models/ImportRecord");

// ✅ Create import record
router.post("/", async (req, res) => {
  try {
    const { userId, lcNumber, importDate, deliveryDate, costs } = req.body;
    
    // ✅ Validate required fields
    if (!userId || !lcNumber || !importDate || !deliveryDate) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // ✅ Check if LC Number already exists for this user
    const existingRecord = await ImportRecord.findOne({ userId, lcNumber });
    if (existingRecord) {
      return res.status(400).json({ error: "LC Number already exists" });
    }

    const totalCost =
      (costs.lcCost || 0) +
      (costs.tt || 0) +
      (costs.freight || 0) +
      (costs.customs || 0) +
      (costs.other || 0);

    const record = await ImportRecord.create({
      userId,
      lcNumber,
      importDate,
      deliveryDate,
      costs,
      totalCost,
    });

    res.status(201).json(record);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create import record" });
  }
});

// ✅ Get all records for user
router.get("/:userId", async (req, res) => {
  try {
    const records = await ImportRecord.find({ userId: req.params.userId }).sort(
      { importDate: -1 }
    );
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch import records" });
  }
});

// ✅ Get single import record by ID
router.get("/record/:id", async (req, res) => {
  try {
    const record = await ImportRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ error: "Import record not found" });
    }
    res.json(record);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch import record" });
  }
});

// ✅ Update import record
router.put("/:id", async (req, res) => {
  try {
    const { lcNumber, importDate, deliveryDate, costs } = req.body;

    // Find the existing record
    const existingRecord = await ImportRecord.findById(req.params.id);
    if (!existingRecord) {
      return res.status(404).json({ error: "Import record not found" });
    }

    // ✅ Check if LC Number already exists for another record (if changed)
    if (lcNumber && lcNumber !== existingRecord.lcNumber) {
      const duplicateRecord = await ImportRecord.findOne({
        userId: existingRecord.userId,
        lcNumber,
        _id: { $ne: req.params.id }
      });
      if (duplicateRecord) {
        return res.status(400).json({ error: "LC Number already exists" });
      }
    }

    const totalCost =
      (costs?.lcCost || 0) +
      (costs?.tt || 0) +
      (costs?.freight || 0) +
      (costs?.customs || 0) +
      (costs?.other || 0);

    const updatedRecord = await ImportRecord.findByIdAndUpdate(
      req.params.id,
      {
        lcNumber: lcNumber || existingRecord.lcNumber,
        importDate: importDate || existingRecord.importDate,
        deliveryDate: deliveryDate || existingRecord.deliveryDate,
        costs: costs || existingRecord.costs,
        totalCost,
      },
      { new: true, runValidators: true }
    );

    res.json(updatedRecord);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update import record" });
  }
});

// ✅ Delete import record
router.delete("/:id", async (req, res) => {
  try {
    const record = await ImportRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ error: "Import record not found" });
    }

    await ImportRecord.findByIdAndDelete(req.params.id);
    res.json({ message: "Import record deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete import record" });
  }
});

// ✅ Get import record by LC Number
router.get("/lc/:userId/:lcNumber", async (req, res) => {
  try {
    const { userId, lcNumber } = req.params;
    const record = await ImportRecord.findOne({ userId, lcNumber });
    if (!record) {
      return res.status(404).json({ error: "Import record not found" });
    }
    res.json(record);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch import record" });
  }
});

module.exports = router;