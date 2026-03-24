interface InventoryFilterProps {
  franchiseId: string;
  warehouseId: string;
  loading: boolean;
  onFranchiseChange: (value: string) => void;
  onWarehouseChange: (value: string) => void;
  onGenerate: () => void;
}

export const InventoryFilter = ({
  franchiseId,
  warehouseId,
  loading,
  onFranchiseChange,
  onWarehouseChange,
  onGenerate,
}: InventoryFilterProps) => (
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
      <label className="filter-label">
        Warehouse ID (optional)
      </label>
      <input
        type="text"
        placeholder="e.g. uuid..."
        value={warehouseId}
        onChange={(e) => onWarehouseChange(e.target.value)}
        className="filter-input wide"
      />
    </div>
    <button
      onClick={onGenerate}
      disabled={loading}
      className="btn-generate"
    >
      {loading ? "Generating..." : "Generate Report"}
    </button>
  </div>
);
