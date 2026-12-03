require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");

const { CLIENT_URL, NODE_ENV } = require("./config/env");
const errorHandler = require("./middleware/errorHandler");

// Route files
const authRoutes = require("./routes/authRoutes");
const locationRoutes = require("./routes/locationRoutes");
const userRoutes = require("./routes/userRoutes");
const path = require("path");
const adminRoutes = require("./routes/adminRoutes");
const dealerRoutes = require("./routes/dealerRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const labourRequirementRoutes = require("./routes/labourRequirementRoutes");
const labourHiringRoutes = require("./routes/labourHiringRoutes");
const purchaseTransactionRoutes = require("./routes/purchaseTransactionRoutes");
const ratingRoutes = require("./routes/ratingRoutes");

const app = express();  

// ─── Security Headers ──────────────────────────────────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// ─── Serve Static Uploads ─────────────────────────────────────────────────
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/uploads", express.static(path.join(__dirname, "uploads")));

// ─── CORS ──────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true, // Required for HTTP-only cookie auth
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ─── Body Parsers ──────────────────────────────────────────────────────────
app.use(express.json({ limit: "10kb" })); // Limit request body size
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

// ─── Global Rate Limiter ───────────────────────────────────────────────────
// Protects all endpoints — tighter limits are applied on OTP routes
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests. Please try again later." },
});
app.use(globalLimiter);

// ─── Health Check ─────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "KrishiDhara API is running.", env: NODE_ENV });
});

// ─── Routes ───────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/dealer", dealerRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/labour-requirements", labourRequirementRoutes);
app.use("/api/labour-hirings", labourHiringRoutes);
app.use("/api/purchase-transactions", purchaseTransactionRoutes);
app.use("/api/ratings", ratingRoutes);

// ─── 404 Handler ──────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found." });
});

// ─── Centralized Error Handler ────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
