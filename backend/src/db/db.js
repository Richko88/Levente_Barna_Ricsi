const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../../.env"), override: true });

const mysql = require("mysql2/promise");
const { drizzle } = require("drizzle-orm/mysql2");
const schema = require("./schema");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME || "express_drizzle_db",
  ...(process.env.DB_LOCAL_SSL === "true" ? { ssl: { rejectUnauthorized: false } } : {}),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: false
});

const db = drizzle(pool, { schema, mode: "default" });

module.exports = { db, pool };
