import { FaCheckCircle, FaTimes } from "react-icons/fa";
import "./UploadSuccess.css";

export default function UploadSuccess({ isOpen, onClose, uploadCount = 1 }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          <FaTimes />
        </button>
        
        <div className="success-icon">
          <FaCheckCircle />
        </div>
        
        <h2>Upload Successful!</h2>
        <p className="success-message">
          {uploadCount === 1 
            ? "Your file has been uploaded successfully." 
            : `${uploadCount} files have been uploaded successfully.`}
        </p>

        <div className="modal-actions">
          <button onClick={onClose} className="btn btn-ok">
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
