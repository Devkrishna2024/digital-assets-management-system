import { useState } from "react";
import { useAssets } from "./hooks/useAssets";
import { useUpload } from "./hooks/useUpload";
import UploadZone from "./components/upload/UploadZone";
import UploadProgress from "./components/upload/UploadProgress";
import UploadError from "./components/upload/UploadError";
import UploadSuccess from "./components/upload/UploadSuccess";
import AssetGrid from "./components/assets/AssetGrid";
import AssetFilters from "./components/assets/AssetFilters";
import EmptyState from "./components/assets/EmptyState";
import Loader from "./components/common/Loader";
import { assetsApi } from "./services/api";
import "./App.css";

export default function App() {
  const [filters, setFilters] = useState({
    type: "",
    search: "",
    tags: "",
    sortBy: "uploadDate",
    order: "DESC",
  });

  const [selectedAssets, setSelectedAssets] = useState(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [uploadTags, setUploadTags] = useState("");

  const { data: assets = [], isLoading, error: assetsError, refetch } = useAssets(filters);
  const { 
    uploadFile, 
    uploadMultipleFiles,
    progress, 
    error: uploadError, 
    setError,
    showSuccess,
    uploadCount,
    closeSuccessModal
  } = useUpload(() => {
    refetch();
  });

  const handleFilterChange = (newFilters) => {
    setFilters({ ...filters, ...newFilters });
    // Clear selection when filters change
    setSelectedAssets(new Set());
  };

  const handleMultipleFiles = async (files) => {
    await uploadMultipleFiles(files, uploadTags);
    // Clear tags after upload
    setUploadTags("");
  };

  const handleSelectAsset = (assetId, isSelected) => {
    const newSelection = new Set(selectedAssets);
    if (isSelected) {
      newSelection.add(assetId);
    } else {
      newSelection.delete(assetId);
    }
    setSelectedAssets(newSelection);
  };

  const handleSelectAll = () => {
    if (selectedAssets.size === assets.length) {
      setSelectedAssets(new Set());
    } else {
      setSelectedAssets(new Set(assets.map(a => a.id)));
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedAssets.size === 0) return;

    const confirmMessage = selectedAssets.size === 1
      ? "Are you sure you want to delete this asset?"
      : `Are you sure you want to delete ${selectedAssets.size} assets?`;

    if (!window.confirm(confirmMessage)) {
      return;
    }

    setIsDeleting(true);
    try {
      const ids = Array.from(selectedAssets).map(id => Number(id)); // Ensure IDs are numbers
      console.log("Deleting assets with IDs:", ids); // Debug log
      
      if (ids.length === 1) {
        await assetsApi.delete(ids[0]);
      } else {
        const response = await assetsApi.deleteMultiple(ids);
        console.log("Delete response:", response.data); // Debug log
      }
      setSelectedAssets(new Set());
      refetch();
    } catch (error) {
      console.error("Delete error:", error); // Debug log
      setError(error.response?.data?.error || error.message || "Failed to delete assets. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownloadSelected = async () => {
    if (selectedAssets.size === 0) return;

    setIsDownloading(true);
    try {
      // Get selected assets
      const selectedAssetsData = assets.filter(asset => selectedAssets.has(asset.id));
      
      if (selectedAssetsData.length === 1) {
        // Single file download - use existing method
        const asset = selectedAssetsData[0];
        const fileUrl = `http://localhost:4000/uploads/${encodeURIComponent(asset.filename)}`;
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
      } else {
        // Multiple files - create zip
        const JSZip = (await import('jszip')).default;
        const zip = new JSZip();

        // Fetch all files and add to zip
        for (const asset of selectedAssetsData) {
          try {
            const fileUrl = `http://localhost:4000/uploads/${encodeURIComponent(asset.filename)}`;
            const response = await fetch(fileUrl);
            const blob = await response.blob();
            zip.file(asset.originalName, blob);
          } catch (error) {
            console.error(`Error fetching ${asset.originalName}:`, error);
            // Continue with other files even if one fails
          }
        }

        // Generate zip file and download
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const url = window.URL.createObjectURL(zipBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `assets-${new Date().getTime()}.zip`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error("Download error:", error);
      setError(error.message || "Failed to download assets. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="app">
      <div className="container">
        <header className="app-header fade-in">
          <h1>Digital Asset Manager</h1>
          <p className="subtitle">Upload, organize, and manage your digital assets</p>
        </header>

        <div className="upload-section fade-in">
          <div className="upload-tags-container card">
            <label htmlFor="upload-tags" className="upload-tags-label">
              Tags (optional)
            </label>
            <input
              id="upload-tags"
              type="text"
              placeholder="Enter tags separated by commas (e.g., nature, vacation, 2024)"
              value={uploadTags}
              onChange={(e) => setUploadTags(e.target.value)}
              className="upload-tags-input"
            />
            <p className="upload-tags-hint">
              Add tags to organize your assets. Separate multiple tags with commas.
            </p>
          </div>
          <UploadZone 
            onFileSelect={handleMultipleFiles} 
            onError={(errorMsg) => setError(errorMsg)}
          />
          <UploadProgress progress={progress} />
          <UploadError 
            error={uploadError} 
            onDismiss={() => setError(null)}
          />
          <UploadSuccess
            isOpen={showSuccess}
            uploadCount={uploadCount}
            onClose={closeSuccessModal}
          />
        </div>

        {assetsError && (
          <div className="alert alert-warning fade-in">
            <span>⚠️</span>
            <span>Unable to connect to backend. Make sure the server is running on http://localhost:4000</span>
          </div>
        )}

        <AssetFilters filters={filters} onFilterChange={handleFilterChange} />

        {isLoading ? (
          <Loader />
        ) : assets.length === 0 ? (
          <EmptyState 
            message={
              filters.search || filters.type || filters.tags
                ? "No assets match your filters"
                : "No assets found"
            }
          />
        ) : (
          <div className="assets-section fade-in">
            <div className="assets-header">
              <div className="assets-header-left">
                <h2>Your Assets</h2>
                <span className="asset-count">{assets.length} asset{assets.length !== 1 ? "s" : ""}</span>
              </div>
              {selectedAssets.size > 0 && (
                <div className="assets-header-actions">
                  <span className="selected-count">
                    {selectedAssets.size} selected
                  </span>
                  <button
                    onClick={handleSelectAll}
                    className="btn btn-secondary"
                  >
                    {selectedAssets.size === assets.length ? "Deselect All" : "Select All"}
                  </button>
                  <button
                    onClick={handleDownloadSelected}
                    disabled={isDownloading}
                    className="btn btn-primary"
                  >
                    {isDownloading ? "Downloading..." : `Download (${selectedAssets.size})`}
                  </button>
                  <button
                    onClick={handleDeleteSelected}
                    disabled={isDeleting}
                    className="btn btn-danger"
                  >
                    {isDeleting ? "Deleting..." : `Delete (${selectedAssets.size})`}
                  </button>
                </div>
              )}
            </div>
            {selectedAssets.size === 0 && assets.length > 0 && (
              <div className="select-hint">
                <span>💡 Select assets using the checkboxes to download or delete them</span>
              </div>
            )}
            <AssetGrid 
              assets={assets} 
              selectedAssets={selectedAssets}
              onSelectAsset={handleSelectAsset}
            />
          </div>
        )}
      </div>
    </div>
  );
}
