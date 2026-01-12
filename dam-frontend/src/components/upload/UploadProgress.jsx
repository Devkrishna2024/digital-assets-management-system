import "./UploadProgress.css";

export default function UploadProgress({ progress }) {
  if (progress === 0) return null;
  
  return (
    <div className="upload-progress">
      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="progress-text">{progress}%</div>
    </div>
  );
}
