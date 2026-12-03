require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");

const app = express();
app.disable("x-powered-by");
app.use(helmet());
const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",").map(s => s.trim()).filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});
app.use("/api/auth", require("./routes/auth"));
app.use("/api/products", require("./routes/products"));

app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use((err, req, res, next) => {
  console.error(err);
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid product ID" });
  if (err.code === 11000) return res.status(409).json({ message: "Admin username already exists" });
  if (err.message === "Origin is not allowed by CORS") return res.status(403).json({ message: err.message });
  res.status(500).json({ message: "Internal server error" });
});

async function start() {
  const required = ["MONGODB_URI", "JWT_SECRET", "ADMIN_USERNAME", "ADMIN_PASSWORD"];
  const missing = required.filter(key => !process.env[key]);
  if (missing.length) throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  if (process.env.JWT_SECRET.length < 32) throw new Error("JWT_SECRET must be at least 32 characters");

  await mongoose.connect(process.env.MONGODB_URI);
  const username = process.env.ADMIN_USERNAME.trim();
  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
  await Admin.findOneAndUpdate(
    { username },
    { $setOnInsert: { username, passwordHash } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => console.log(`Dealzy API listening on port ${port}`));
}

start().catch(err => { console.error("Startup failed:", err.message); process.exit(1); });
