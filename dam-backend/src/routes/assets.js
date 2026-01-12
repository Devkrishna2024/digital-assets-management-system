import express from "express";
import multer from "multer";
import { db } from "../db.js";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { existsSync, mkdirSync, unlinkSync } from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = join(__dirname, "uploads");
if (!existsSync(uploadsDir)) {
  mkdirSync(uploadsDir, { recursive: true });
}

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/", "video/", "application/pdf"];
    const isValid = allowedTypes.some((type) => file.mimetype.startsWith(type));
    if (isValid) {
      cb(null, true);
    } else {
      // Store error in request for later handling
      req.fileValidationError = "Unsupported file type";
      cb(new Error("Unsupported file type. Only images, videos, and PDFs are allowed."), false);
    }
  },
});

// Upload asset
router.post("/upload", (req, res, next) => {
  upload.single("file")(req, res, (err) => {
    // Handle multer errors
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({ 
            error: "File size exceeds 100MB limit. Please upload a smaller file." 
          });
        }
        return res.status(400).json({ 
          error: err.message || "File upload error occurred." 
        });
      }
      // Handle file validation errors
      if (err.message && err.message.includes("Unsupported file type")) {
        return res.status(400).json({ 
          error: "Unsupported file type. Only images, videos, and PDFs are allowed." 
        });
      }
      return res.status(400).json({ 
        error: err.message || "File upload error occurred." 
      });
    }

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ 
        error: "No file uploaded or file type not supported. Please upload images, videos, or PDFs only." 
      });
    }

  const { tags } = req.body;
  const asset = {
    filename: req.file.filename,
    originalName: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size,
    tags: tags || "",
  };

  db.run(
    `INSERT INTO assets (filename, originalName, mimetype, size, tags) 
     VALUES (?, ?, ?, ?, ?)`,
    [asset.filename, asset.originalName, asset.mimetype, asset.size, asset.tags],
    function (err) {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({ error: "Failed to save asset metadata" });
      }
      res.json({
        id: this.lastID,
        ...asset,
        uploadDate: new Date().toISOString(),
      });
    }
  );
  });
});

// Get all assets with optional filtering
router.get("/", (req, res) => {
  const { type, search, tags, sortBy = "uploadDate", order = "DESC" } = req.query;

  let query = "SELECT * FROM assets WHERE 1=1";
  const params = [];

  if (type) {
    query += " AND mimetype LIKE ?";
    params.push(`${type}%`);
  }

  if (search) {
    query += " AND (originalName LIKE ? OR tags LIKE ?)";
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm);
  }

  if (tags) {
    query += " AND tags LIKE ?";
    params.push(`%${tags}%`);
  }

  const validSortBy = ["uploadDate", "originalName", "size"];
  const sortColumn = validSortBy.includes(sortBy) ? sortBy : "uploadDate";
  const sortOrder = order.toUpperCase() === "ASC" ? "ASC" : "DESC";

  query += ` ORDER BY ${sortColumn} ${sortOrder}`;

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Failed to fetch assets" });
    }
    res.json(rows);
  });
});

// Bulk delete assets - MUST be before /:id routes
router.post("/delete-multiple", (req, res) => {
  const { ids } = req.body;
  
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ error: "No asset IDs provided" });
  }

  // Convert IDs to integers to ensure proper type matching
  const numericIds = ids.map(id => parseInt(id, 10)).filter(id => !isNaN(id));
  
  if (numericIds.length === 0) {
    return res.status(400).json({ error: "Invalid asset IDs provided" });
  }

  // Get all filenames for the assets to be deleted
  const placeholders = numericIds.map(() => "?").join(",");
  db.all(`SELECT id, filename FROM assets WHERE id IN (${placeholders})`, numericIds, (err, rows) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Failed to fetch assets" });
    }

    if (rows.length === 0) {
      return res.status(404).json({ error: "No assets found with the provided IDs" });
    }

    const filenames = rows.map(row => row.filename);
    const foundIds = rows.map(row => row.id);

    // Delete from database using foundIds
    const deletePlaceholders = foundIds.map(() => "?").join(",");
    db.run(`DELETE FROM assets WHERE id IN (${deletePlaceholders})`, foundIds, (err) => {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({ error: "Failed to delete assets" });
      }

      // Delete physical files
      let deletedCount = 0;
      filenames.forEach(filename => {
        const filePath = join(uploadsDir, filename);
        try {
          if (existsSync(filePath)) {
            unlinkSync(filePath);
            deletedCount++;
          }
        } catch (fileErr) {
          console.error(`Error deleting file ${filename}:`, fileErr);
        }
      });

      res.json({ 
        message: `${foundIds.length} asset(s) deleted successfully`,
        deletedCount: foundIds.length,
        filesDeleted: deletedCount
      });
    });
  });
});

// Get single asset by ID
router.get("/:id", (req, res) => {
  const { id } = req.params;
  db.get("SELECT * FROM assets WHERE id = ?", [id], (err, row) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Failed to fetch asset" });
    }
    if (!row) {
      return res.status(404).json({ error: "Asset not found" });
    }
    res.json(row);
  });
});

// Delete asset
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  
  // First get the filename to delete the file
  db.get("SELECT filename FROM assets WHERE id = ?", [id], (err, row) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Failed to fetch asset" });
    }
    if (!row) {
      return res.status(404).json({ error: "Asset not found" });
    }

    const filePath = join(uploadsDir, row.filename);

    // Delete from database
    db.run("DELETE FROM assets WHERE id = ?", [id], (err) => {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({ error: "Failed to delete asset" });
      }
      
      // Delete physical file
      try {
        if (existsSync(filePath)) {
          unlinkSync(filePath);
        }
      } catch (fileErr) {
        console.error("Error deleting file:", fileErr);
        // Continue even if file deletion fails
      }
      
      res.json({ message: "Asset deleted successfully" });
    });
  });
});

export default router;
