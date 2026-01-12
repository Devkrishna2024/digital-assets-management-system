import express from "express";
import cors from "cors";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { existsSync, statSync, createReadStream } from "fs";
import { lookup } from "mime-types";
import assetRoutes from "./routes/assets.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded files with proper handling of special characters
// Custom route to handle URL-encoded filenames
app.get("/uploads/:filename(*)", (req, res) => {
  const { filename } = req.params;
  // Decode the filename to handle URL encoding
  const decodedFilename = decodeURIComponent(filename);
  const filePath = join(__dirname, "routes", "uploads", decodedFilename);
  
  if (!existsSync(filePath)) {
    return res.status(404).json({ error: "File not found" });
  }

  // Get file stats for proper headers
  const stats = statSync(filePath);
  const fileSize = stats.size;
  const mimeType = lookup(filePath) || "application/octet-stream";
  
  // Set headers for proper file serving
  res.setHeader("Content-Type", mimeType);
  res.setHeader("Content-Length", fileSize);
  
  // Enable range requests for video streaming (seeking support)
  if (mimeType.startsWith("video/") || mimeType.startsWith("audio/")) {
    res.setHeader("Accept-Ranges", "bytes");
    
    const range = req.headers.range;
    if (range) {
      // Parse range header
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = (end - start) + 1;
      const stream = createReadStream(filePath, { start, end });
      
      res.status(206); // Partial Content
      res.setHeader("Content-Range", `bytes ${start}-${end}/${fileSize}`);
      res.setHeader("Content-Length", chunksize);
      
      stream.pipe(res);
      return;
    }
  }
  
  // For non-range requests or non-video files, send the entire file
  res.sendFile(filePath);
});

// API Routes
app.use("/api/assets", assetRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
