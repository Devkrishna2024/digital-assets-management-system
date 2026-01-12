import { FaDownload, FaFilePdf, FaVideo, FaEye } from "react-icons/fa";
import { formatDate } from "../../utils/formatDate";
import "./AssetCard.css";

export default function AssetCard({ asset, isSelected, onSelect }) {
  const isImage = asset.mimetype.startsWith("image");
  const isVideo = asset.mimetype.startsWith("video");
  const isPdf = asset.mimetype === "application/pdf";
  const tags = asset.tags ? asset.tags.split(",").filter(t => t.trim()) : [];

  // Properly encode the filename for URL
  const fileUrl = `http://localhost:4000/uploads/${encodeURIComponent(asset.filename)}`;

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return "0 B";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + " MB";
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
  };

  const handleView = (e) => {
    e.preventDefault();
    window.open(fileUrl, '_blank');
  };

  const handleDownload = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(fileUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = asset.originalName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  return (
    <div className={`asset-card card fade-in ${isSelected ? 'selected' : ''}`}>
      <div className="asset-checkbox-container">
        <input
          type="checkbox"
          checked={isSelected || false}
          onChange={(e) => onSelect?.(asset.id, e.target.checked)}
          className="asset-checkbox"
          onClick={(e) => e.stopPropagation()}
        />
      </div>
      <div className="asset-preview">
        {isImage ? (
          <img
            src={fileUrl}
            alt={asset.originalName}
            className="asset-image"
          />
        ) : (
          <div className="asset-placeholder">
            {isVideo && <FaVideo className="placeholder-icon" />}
            {isPdf && <FaFilePdf className="placeholder-icon pdf" />}
          </div>
        )}
      </div>

      <div className="asset-info">
        <h3 className="asset-name" title={asset.originalName}>
          {asset.originalName}
        </h3>
        
        <div className="asset-meta">
          <span>{formatDate(asset.uploadDate)}</span>
          <span className="meta-separator">•</span>
          <span>{formatFileSize(asset.size)}</span>
        </div>

        {tags.length > 0 && (
          <div className="asset-tags">
            {tags.slice(0, 3).map((tag, idx) => (
              <span key={idx} className="badge badge-blue">
                {tag.trim()}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="badge badge-gray">
                +{tags.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="asset-actions">
          <button
            onClick={handleView}
            className="action-btn view-btn"
            title="View in new tab"
          >
            <FaEye />
            <span>View</span>
          </button>
          <button
            onClick={handleDownload}
            className="action-btn download-btn"
            title="Download file"
          >
            <FaDownload />
            <span>Download</span>
          </button>
        </div>
      </div>
    </div>
  );
}
