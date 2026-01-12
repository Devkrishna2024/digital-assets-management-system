import sqlite3 from "sqlite3";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, "database.sqlite");

const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
  if (err) {
    console.error("Error opening database:", err.message);
    return;
  }
  
  console.log("\n" + "=".repeat(80));
  console.log("📊 DATABASE CONTENTS");
  console.log("=".repeat(80) + "\n");

  // Get all assets
  db.all("SELECT * FROM assets ORDER BY uploadDate DESC", (err, rows) => {
    if (err) {
      console.error("Error querying assets:", err.message);
      db.close();
      return;
    }

    if (rows.length === 0) {
      console.log("No assets found in the database.\n");
      db.close();
      return;
    }

    console.log(`Total Assets: ${rows.length}\n`);
    console.log("-".repeat(80));

    rows.forEach((asset, index) => {
      console.log(`\n${index + 1}. Asset ID: ${asset.id}`);
      console.log(`   Filename: ${asset.filename}`);
      console.log(`   Original Name: ${asset.originalName}`);
      console.log(`   MIME Type: ${asset.mimetype}`);
      console.log(`   Size: ${formatFileSize(asset.size)}`);
      console.log(`   Upload Date: ${new Date(asset.uploadDate).toLocaleString()}`);
      
      // Show tags in detail
      if (asset.tags && asset.tags.trim() !== "") {
        const tags = asset.tags.split(",").map(t => t.trim()).filter(t => t);
        console.log(`   Tags (${tags.length}):`);
        tags.forEach((tag, idx) => {
          console.log(`      ${idx + 1}. "${tag}"`);
        });
      } else {
        console.log(`   Tags: (empty)`);
      }
      
      console.log("-".repeat(80));
    });

    // Summary statistics
    console.log("\n" + "=".repeat(80));
    console.log("📈 SUMMARY STATISTICS");
    console.log("=".repeat(80));
    
    // Count by type
    db.all(`
      SELECT 
        CASE 
          WHEN mimetype LIKE 'image/%' THEN 'Images'
          WHEN mimetype LIKE 'video/%' THEN 'Videos'
          WHEN mimetype = 'application/pdf' THEN 'PDFs'
          ELSE 'Other'
        END as type,
        COUNT(*) as count
      FROM assets
      GROUP BY type
    `, (err, typeStats) => {
      if (!err && typeStats.length > 0) {
        console.log("\nBy File Type:");
        typeStats.forEach(stat => {
          console.log(`  ${stat.type}: ${stat.count}`);
        });
      }

      // Count assets with tags
      db.get(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN tags IS NOT NULL AND tags != '' THEN 1 ELSE 0 END) as with_tags,
          SUM(CASE WHEN tags IS NULL OR tags = '' THEN 1 ELSE 0 END) as without_tags
        FROM assets
      `, (err, tagStats) => {
        if (!err && tagStats) {
          console.log("\nTag Statistics:");
          console.log(`  Assets with tags: ${tagStats.with_tags}`);
          console.log(`  Assets without tags: ${tagStats.without_tags}`);
        }

        // Show all unique tags
        db.all(`
          SELECT DISTINCT tags 
          FROM assets 
          WHERE tags IS NOT NULL AND tags != ''
        `, (err, tagRows) => {
          if (!err && tagRows.length > 0) {
            console.log("\nAll Tags in Database:");
            const allTags = new Set();
            tagRows.forEach(row => {
              if (row.tags) {
                row.tags.split(",").forEach(tag => {
                  const trimmed = tag.trim();
                  if (trimmed) allTags.add(trimmed);
                });
              }
            });
            
            if (allTags.size > 0) {
              Array.from(allTags).sort().forEach((tag, idx) => {
                console.log(`  ${idx + 1}. "${tag}"`);
              });
            } else {
              console.log("  (no tags found)");
            }
          }
          
          console.log("\n" + "=".repeat(80) + "\n");
          db.close();
        });
      });
    });
  });
});

function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return "0 B";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
}
