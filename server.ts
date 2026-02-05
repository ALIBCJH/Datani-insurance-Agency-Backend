import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import { connectToDatabase } from "./config/db.js";
import adminRoutes from "./routes/admin.routes.js";
import customerRoutes from "./routes/customer.routes.js";
import policyRoutes from "./routes/policy.routes.js";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS middleware
app.use(cors());

// Middleware to parse JSON requests
app.use(express.json());

// Connect to MongoDB
connectToDatabase();

// Register routes
app.use("/api/admin", adminRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/policies", policyRoutes);

// Root endpoint
app.get("/", (req, res) => {
  res.json({ 
    message: "Insurance App API", 
    version: "2.0.0",
    status: "running" 
  });
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on PORT: ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});
