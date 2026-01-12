import "./Loader.css";

export default function Loader({ message = "Loading assets..." }) {
  return (
    <div className="loader-container">
      <div className="spinner" style={{ width: "48px", height: "48px" }}></div>
      <p className="loader-text">{message}</p>
    </div>
  );
}
