import { useState } from "react";
import { api } from "../services/api";
import { validateFile } from "../utils/fileValidation";

export function useUpload(onSuccess) {
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [uploadCount, setUploadCount] = useState(0);

  const uploadSingleFile = async (file, tags = "") => {
    // Clear any previous errors
    setError(null);
    
    if (!file) {
      return;
    }

    // Validate file type
    if (!validateFile(file)) {
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      setError(`Unsupported file type (.${fileExtension}). Please upload images, videos, or PDFs only.`);
      return;
    }

    // Validate file size
    if (file.size > 100 * 1024 * 1024) {
      const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
      setError(`File size (${sizeInMB} MB) exceeds 100MB limit. Please upload a smaller file.`);
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    if (tags) {
      formData.append("tags", tags);
    }

    setIsUploading(true);
    setError(null);

    try {
      await api.post("/assets/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: e => {
          setProgress(Math.round((e.loaded * 100) / e.total));
        },
      });
      
      setError(null);
      onSuccess?.();
      return true; // Success
    } catch (err) {
      // Handle different error types
      if (err.response?.status === 400) {
        // Bad request - validation error from server
        setError(err.response?.data?.error || "Invalid file. Please check file type and size.");
      } else if (err.code === "ECONNABORTED" || err.message?.includes("timeout")) {
        setError("Upload timeout. The file might be too large or connection is slow.");
      } else if (err.response?.status === 413) {
        setError("File size exceeds 100MB limit. Please upload a smaller file.");
      } else if (err.response?.status >= 500) {
        setError("Server error. Please try again later.");
      } else {
        setError(err.response?.data?.error || err.message || "Upload failed. Please try again.");
      }
      setProgress(0);
      setIsUploading(false);
      return false; // Failed
    }
  };

  const uploadFile = async (file, tags = "") => {
    const success = await uploadSingleFile(file, tags);
    if (success) {
      setUploadCount(1);
      setTimeout(() => {
        setShowSuccess(true);
        setProgress(0);
        setIsUploading(false);
      }, 300);
    }
  };

  const uploadMultipleFiles = async (files, tags = "") => {
    if (!files || files.length === 0) return;
    
    setError(null);
    setIsUploading(true);
    setProgress(0);
    
    let successCount = 0;
    const totalFiles = files.length;
    
    // Upload files sequentially
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      // Validate file type
      if (!validateFile(file)) {
        const fileExtension = file.name.split('.').pop()?.toLowerCase();
        setError(`Unsupported file type (.${fileExtension}). Please upload images, videos, or PDFs only.`);
        continue;
      }

      // Validate file size
      if (file.size > 100 * 1024 * 1024) {
        const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
        setError(`File size (${sizeInMB} MB) exceeds 100MB limit. Please upload a smaller file.`);
        continue;
      }

      const formData = new FormData();
      formData.append("file", file);
      if (tags && tags.trim()) {
        formData.append("tags", tags.trim());
      }

      try {
        await api.post("/assets/upload", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          onUploadProgress: e => {
            // Calculate overall progress across all files
            const fileProgress = Math.round((e.loaded * 100) / e.total);
            const overallProgress = Math.round(((i * 100) + fileProgress) / totalFiles);
            setProgress(overallProgress);
          },
        });
        successCount++;
        onSuccess?.();
      } catch (err) {
        if (err.response?.status === 400) {
          setError(err.response?.data?.error || "Invalid file. Please check file type and size.");
        } else {
          setError(err.response?.data?.error || err.message || "Upload failed. Please try again.");
        }
      }
    }
    
    // Show success modal with count
    if (successCount > 0) {
      setUploadCount(successCount);
      setTimeout(() => {
        setShowSuccess(true);
        setProgress(0);
        setIsUploading(false);
      }, 300);
    } else {
      setProgress(0);
      setIsUploading(false);
    }
  };

  const closeSuccessModal = () => {
    setShowSuccess(false);
    setUploadCount(0); // Reset count when modal closes
  };

  return { 
    uploadFile, 
    uploadMultipleFiles,
    progress, 
    error, 
    isUploading, 
    setError,
    showSuccess,
    uploadCount,
    closeSuccessModal
  };
}
