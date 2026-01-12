import { useEffect } from "react";
import "./UploadError.css";

export default function UploadError({ error, onDismiss }) {
  useEffect(() => {
    // Auto-dismiss error after 5 seconds
    if (error) {
      const timer = setTimeout(() => {
        onDismiss?.();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, onDismiss]);

  if (!error) return null;
  
  // Determine error type for better styling
  const isFileTypeError = error.toLowerCase().includes("unsupported") || error.toLowerCase().includes("file type");
  const isFileSizeError = error.toLowerCase().includes("size") || error.toLowerCase().includes("100mb") || error.toLowerCase().includes("mb");
  
  return (
    <div className={`alert alert-error fade-in ${isFileTypeError ? 'error-file-type' : isFileSizeError ? 'error-file-size' : ''}`}>
      <span className="error-icon">
        {isFileTypeError ? '📄' : isFileSizeError ? '📦' : '❌'}
      </span>
      <span className="error-message">{error}</span>
      <button 
        className="error-dismiss" 
        onClick={onDismiss}
        aria-label="Dismiss error"
      >
        ×
      </button>
    </div>
  );
}
