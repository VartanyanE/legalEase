// backend/server.js

import express from "express";
import cors from "cors";
import fileUpload from "express-fileupload";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import analyzeRoutes from "./routes/analyzeRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5050;

// ✅ Resolve __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Path to the built React frontend
const frontendPath = path.join(__dirname, "../frontend/build");

// ✅ Middleware
app.use(cors());
app.use(express.json());
app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "/tmp/",
    limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB max upload size
  })
);

// ✅ API Routes
app.use("/api/analyze", analyzeRoutes);

// ✅ Health check (for Render uptime pings)
app.get("/health", (_, res) => {
  res.json({ status: "✅ LegalEase API is running" });
});

// ✅ Serve React frontend build
app.use(express.static(frontendPath));

// ✅ FIX: Regex wildcard route (Express 5-safe)
app.get(/.*/, (_, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

// ✅ Start server
app.listen(PORT, () => {
  console.log(`⚖️  LegalEase server running on port ${PORT}`);
});
