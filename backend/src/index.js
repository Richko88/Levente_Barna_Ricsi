const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const express = require("express");
const cors = require("cors");
const { pool } = require("./db/db");

const authRoutes = require("./routes/auth");
const lessonRoutes = require("./routes/lessons");
const registrationRoutes = require("./routes/registrations");

const app = express();
const PORT = Number(process.env.BACKEND_PORT || 3000);
const FRONTEND_PORT = Number(process.env.FRONTEND_PORT || 5173);

app.use(cors({
  origin: process.env.CORS_ORIGIN || `http://localhost:${FRONTEND_PORT}`,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "A Nyílt Nap API működik.",
    port: PORT
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/lessons", lessonRoutes);
app.use("/api/registrations", registrationRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "A keresett API végpont nem található." });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({
    success: false,
    message: "Váratlan szerverhiba történt."
  });
});

const server = app.listen(PORT, () => {
  console.log(`A Nyílt Nap backend fut: http://localhost:${PORT}`);
});

const shutdown = async () => {
  server.close();
  await pool.end();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);