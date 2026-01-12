import "./AssetFilters.css";

export default function AssetFilters({ filters, onFilterChange }) {
  return (
    <div className="filters card fade-in">
      <div className="filters-grid">
        <div className="filter-group">
          <label>Search</label>
          <input
            type="text"
            className="input"
            placeholder="Search by name or tags..."
            value={filters?.search || ""}
            onChange={(e) => onFilterChange?.({ ...filters, search: e.target.value })}
          />
        </div>
        
        <div className="filter-group">
          <label>File Type</label>
          <select
            className="select"
            value={filters?.type || ""}
            onChange={(e) => onFilterChange?.({ ...filters, type: e.target.value })}
          >
            <option value="">All types</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
            <option value="application/pdf">PDFs</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Sort By</label>
          <select
            className="select"
            value={filters?.sortBy || "uploadDate"}
            onChange={(e) => onFilterChange?.({ ...filters, sortBy: e.target.value })}
          >
            <option value="uploadDate">Upload Date</option>
            <option value="originalName">Name</option>
            <option value="size">Size</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Order</label>
          <select
            className="select"
            value={filters?.order || "DESC"}
            onChange={(e) => onFilterChange?.({ ...filters, order: e.target.value })}
          >
            <option value="DESC">Newest First</option>
            <option value="ASC">Oldest First</option>
          </select>
        </div>
      </div>
    </div>
  );
}
