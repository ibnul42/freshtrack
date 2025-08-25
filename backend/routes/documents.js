const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Document = require("../models/Document.js");
const jwt = require("jsonwebtoken");
const ImportRecord = require("../models/ImportRecord");

const router = express.Router();

// 📂 Setup multer for local storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "uploads";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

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

// 📌 Upload document
router.post(
  "/",
  authMiddleware,
  upload.single("document"),
  async (req, res) => {
    try {
      const { lcNumber, id } = req.body;
      // ✅ If LC Number provided, check if it exists for that user
      if (lcNumber) {
        const importRecord = await ImportRecord.findOne({ id, lcNumber });
        if (!importRecord) {
          fs.unlinkSync(req.file.path);
          return res.status(400).json({ error: "LC Number not found" });
        }
      }
      const doc = new Document({
        userId: req.user.id,
        lcNumber: req.body.lcNumber,
        fileName: req.file.originalname,
        filePath: req.file.path, // This should be the relative path
        fileType: req.file.mimetype,
        uploadedAt: new Date(),
      });

      console.log("File uploaded to:", req.file.path); // Debug log

      await doc.save();
      res.json({ message: "File uploaded successfully", doc });
    } catch (err) {
      console.error("Upload error:", err);
      res.status(500).json({ error: "Upload failed" });
    }
  }
);

// 📌 Get documents for a user
router.get("/:userId", authMiddleware, async (req, res) => {
  try {
    const docs = await Document.find({ userId: req.params.userId }).sort({
      uploadedAt: -1,
    });
    res.json(docs);
  } catch {
    res.status(500).json({ error: "Failed to fetch documents" });
  }
});

// 📌 Delete document
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });

    fs.unlinkSync(doc.filePath); // Remove file from uploads folder
    await Document.findByIdAndDelete(req.params.id);

    res.json({ message: "Document deleted" });
  } catch {
    res.status(500).json({ error: "Delete failed" });
  }
});

// 📌 Download document - FIXED
router.get("/download/:id", authMiddleware, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }

    if (doc.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }
    const filePath = path.join(__dirname, "../../", doc.filePath);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "File not found on server" });
    }

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${doc.fileName}"`
    );
    res.setHeader("Content-Type", doc.fileType);

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (error) {
    console.error("Download error:", error);
    res.status(500).json({ error: "Download failed" });
  }
});

module.exports = router;
