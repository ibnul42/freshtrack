const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/auth");
const importRoutes = require("./routes/import");
const inventoryRoutes = require("./routes/inventory");
const documentsRoute = require("./routes/documents");
const sellRoutes = require("./routes/sell");
require("dotenv").config({ path: __dirname + "/.env" });

const app = express();

// Allow frontend requests with credentials (cookies)
const corsOptions = {
  origin: "http://localhost:3000",
  credentials: true,
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser()); // Must be used to parse cookies

app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/import", importRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/documents", documentsRoute);
app.use("/api/sell", sellRoutes);

const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => console.error(err));
