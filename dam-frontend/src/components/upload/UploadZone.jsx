import { useDropzone } from "react-dropzone";
import { FaCloudUploadAlt } from "react-icons/fa";
import "./UploadZone.css";

export default function UploadZone({ onFileSelect, onError }) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles, rejectedFiles) => {
      // Handle rejected files
      if (rejectedFiles && rejectedFiles.length > 0) {
        const rejection = rejectedFiles[0];
        if (rejection.errors) {
          rejection.errors.forEach(error => {
            if (error.code === "file-invalid-type") {
              onError?.("Unsupported file type. Please upload images, videos, or PDFs only.");
            } else if (error.code === "file-too-large") {
              onError?.("File size exceeds 100MB limit. Please upload a smaller file.");
            } else {
              onError?.(error.message || "File upload error.");
            }
          });
        }
        return;
      }
      
      // Handle accepted files - support multiple files
      if (acceptedFiles && acceptedFiles.length > 0) {
        // Pass all files at once for batch upload
        onFileSelect(acceptedFiles);
      }
    },
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
      'video/*': ['.mp4', '.webm', '.mov'],
      'application/pdf': ['.pdf']
    },
    maxSize: 100 * 1024 * 1024, // 100MB
    multiple: true, // Enable multiple file uploads
  });

  return (
    <div 
      {...getRootProps()} 
      className={`upload-zone ${isDragActive ? 'drag-active' : ''}`}
    >
      <input {...getInputProps()} />
      <div className="upload-content">
        <FaCloudUploadAlt className="upload-icon" />
        <h3>{isDragActive ? "Drop files here" : "Drag & drop or click to upload"}</h3>
        <p>Supports images, videos, and PDFs (max 100MB per file)</p>
        <p className="upload-hint">You can upload multiple files at once</p>
      </div>
    </div>
  );
}
