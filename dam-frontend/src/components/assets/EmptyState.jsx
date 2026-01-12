import "./EmptyState.css";

export default function EmptyState({ message = "No assets found" }) {
  return (
    <div className="empty-state card fade-in">
      <div className="empty-icon">📁</div>
      <h3>{message}</h3>
      <p>Upload your first asset to get started</p>
    </div>
  );
}
