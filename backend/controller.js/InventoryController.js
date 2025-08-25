const Inventory = require("../models/Inventory");

function toNumber(n, fallback = 0) {
  const v = Number(n);
  return Number.isFinite(v) ? v : fallback;
}

exports.getInventory = async function (req, res) {
  try {
    const userId = req.user?.id || req.params.userId;
    const items = await Inventory.find({ userId }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error("getInventory error:", err);
    res.status(500).json({ error: "Failed to fetch inventory" });
  }
};

exports.addInventory = async function (req, res) {
  try {
    const {
      itemName,
      category,
      sku,
      quantity,
      unitPrice,
      notes,
      lcNumber,
      importId,
      addedDate,
    } = req.body;

    if (!itemName || req.user?.id == null) {
      return res
        .status(400)
        .json({ error: "Missing required fields: itemName" });
    }

    const doc = await Inventory.create({
      userId: req.user.id,
      itemName,
      category: category || "General",
      sku: sku || "",
      quantity: toNumber(quantity, 0),
      unitPrice: toNumber(unitPrice, 0),
      notes: notes || "",
      lcNumber: lcNumber || "",
      importId: importId || null,
      addedDate: addedDate ? new Date(addedDate) : new Date(),
      totalValue: 0, // will be recalculated by pre-save
    });

    res.status(201).json(doc);
  } catch (err) {
    console.error("addInventory error:", err);
    res.status(500).json({ error: "Failed to add inventory" });
  }
};

exports.updateInventory = async function (req, res) {
  try {
    const { id } = req.params;
    const existing = await Inventory.findById(id);
    if (!existing) return res.status(404).json({ error: "Item not found" });
    if (String(existing.userId) !== String(req.user.id)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const payload = { ...req.body };

    if (payload.quantity != null)
      payload.quantity = toNumber(payload.quantity, existing.quantity);
    if (payload.unitPrice != null)
      payload.unitPrice = toNumber(payload.unitPrice, existing.unitPrice);

    Object.assign(existing, payload);
    // ensure totalValue recalculated
    existing.totalValue =
      Number(existing.quantity) * Number(existing.unitPrice);

    const saved = await existing.save();
    res.json(saved);
  } catch (err) {
    console.error("updateInventory error:", err);
    res.status(500).json({ error: "Failed to update inventory" });
  }
};

exports.deleteInventory = async function (req, res) {
  try {
    const { id } = req.params;
    const existing = await Inventory.findById(id);
    if (!existing) return res.status(404).json({ error: "Item not found" });
    if (String(existing.userId) !== String(req.user.id)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    await Inventory.findByIdAndDelete(id);
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    console.error("deleteInventory error:", err);
    res.status(500).json({ error: "Failed to delete inventory" });
  }
};
