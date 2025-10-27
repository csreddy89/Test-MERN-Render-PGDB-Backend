// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pkg from "pg";

dotenv.config();
const { Pool } = pkg;

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());

// 🧩 Connect to PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // required by Render
});

// Test DB connection
pool.connect()
  .then(() => console.log("✅ Connected to PostgreSQL"))
  .catch((err) => console.error("❌ Database connection error:", err.message));

// API route
app.get("/api/hello", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS time");
    res.json({
      message: "Hello from Node + PostgreSQL backend!",
      serverTime: result.rows[0].time,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database query failed" });
  }
});

// Initialize table
app.get("/api/init", async (req, res) => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS visitors (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    res.json({ message: "✅ Table 'visitors' initialized" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create table" });
  }
});

// Add new visitor
app.post("/api/add", async (req, res) => {
  const { name } = req.body;
  try {
    await pool.query("INSERT INTO visitors (name) VALUES ($1)", [name]);
    res.json({ message: "✅ Visitor added successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Insert failed" });
  }
});

// List all visitors
app.get("/api/list", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM visitors ORDER BY id DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Fetch failed" });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
