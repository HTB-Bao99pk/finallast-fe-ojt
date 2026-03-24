interface PerformanceFilterProps {
  franchiseId: string;
  startDate: string;
  endDate: string;
  category: string;
  loading: boolean;
  onFranchiseChange: (value: string) => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onGenerate: () => void;
}

export const PerformanceFilter = ({
  franchiseId,
  startDate,
  endDate,
  category,
  loading,
  onFranchiseChange,
  onStartDateChange,
  onEndDateChange,
  onCategoryChange,
  onGenerate,
}: PerformanceFilterProps) => (
  <div className="filter-container">
    <div className="filter-group">
      <label className="filter-label">
        Franchise ID (optional)
      </label>
      <input
        type="text"
        placeholder="e.g. uuid..."
        value={franchiseId}
        onChange={(e) => onFranchiseChange(e.target.value)}
        className="filter-input wide"
      />
    </div>
    <div className="filter-group">
      <label className="filter-label">Start Date</label>
      <input
        type="date"
        value={startDate}
        onChange={(e) => onStartDateChange(e.target.value)}
        className="filter-input"
      />
    </div>
    <div className="filter-group">
      <label className="filter-label">End Date</label>
      <input
        type="date"
        value={endDate}
        onChange={(e) => onEndDateChange(e.target.value)}
        className="filter-input"
      />
    </div>
    <div className="filter-group">
      <label className="filter-label">
        Category (optional)
      </label>
      <input
        type="text"
        placeholder="e.g. Beverages..."
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="filter-input category"
      />
    </div>
    <button
      onClick={onGenerate}
      disabled={loading || !startDate || !endDate}
      className="btn-generate"
    >
      {loading ? "Generating..." : "Generate Report"}
    </button>
  </div>
);
