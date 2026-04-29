const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const analyzeRoutes = require("./routes/analyzeRoutes");
app.use("/", analyzeRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("Backend running with structure");
});

// Start server
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});