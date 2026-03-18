import { useEffect, useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { 
  getCategories, 
  deleteCategory, 
  createCategory, 
  updateCategory,
  getItemsByWarehouse 
} from "@/services/warehouseService";
import "@/assets/css/warehouseCategory.css"; 

const Category = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editCat, setEditCat] = useState<any>(null);
  const [formData, setFormData] = useState({ name: "", description: "", displayOrder: 0 });

  const navigate = useNavigate();
  const location = useLocation();
  const warehouseId = new URLSearchParams(location.search).get("warehouseId");

  useEffect(() => { if (warehouseId) loadData(); }, [warehouseId]);

  const loadData = async () => {
    const [resCats, resItems] = await Promise.all([
      getCategories(Number(warehouseId)),
      getItemsByWarehouse(Number(warehouseId))
    ]);
    // Lấy toàn bộ danh mục từ API
    setCategories(resCats?.data || []);
    setItems(resItems?.data || []);
  };

  // Sắp xếp theo thứ tự hiển thị (displayOrder) trước khi render
  const sortedCategories = useMemo(() => {
    return [...categories].sort((a, b) => a.displayOrder - b.displayOrder);
  }, [categories]);

  const handleSave = async () => {
    if (!formData.name) return;
    try {
      if (editCat) {
        await updateCategory(editCat.id, formData);
      } else {
        await createCategory({ ...formData, warehouseId: Number(warehouseId), status: "ACTIVE" });
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) { alert("Error saving category."); }
  };

  const handleHardDelete = async (c: any) => {
    const hasItems = items.some(item => item.catergoryName === c.name);
    if (hasItems) {
      alert("Cannot delete! This category contains items.");
      return;
    }
    if (window.confirm(`Permanently delete category: ${c.name}?`)) {
      try {
        await deleteCategory(c.id);
        loadData();
      } catch (err: any) {
        alert(err.response?.data?.message || "Error deleting category.");
      }
    }
  };

  return (
    <div className="category-page-wrapper">
      <div className="top-nav-bar">
        <button className="btn-back-link" onClick={() => navigate("/admin/warehouse/warehouses")}>
          ← Back to Warehouses
        </button>
      </div>

      <div className="item-tab-header">
        <button className="tab-btn" onClick={() => navigate(`/admin/warehouse/items?warehouseId=${warehouseId}`)}>Items</button>
        <button className="tab-btn active">Categories</button>
      </div>

      <div className="category-page-content">
        <div className="header-flex">
          <h1>Category Management</h1>
          <button className="btn-add-main" onClick={() => { 
            setEditCat(null); 
            setFormData({ name: "", description: "", displayOrder: 0 }); 
            setIsModalOpen(true); 
          }}>
            + Add Category
          </button>
        </div>

        <div className="table-container">
          <table className="category-table">
            <thead>
              <tr>
                <th style={{ width: '60px' }}>No.</th>
                <th>Category Name</th>
                <th>Description</th>
                <th style={{ width: '150px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedCategories.map((c, index) => {
                const isUsed = items.some(item => item.catergoryName === c.name);
                return (
                  <tr key={c.id}>
                    {/* Hiển thị số thứ tự tăng dần */}
                    <td>{index + 1}</td>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.description || "—"}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-edit-sm" onClick={() => { 
                          setEditCat(c); 
                          setFormData({ name: c.name, description: c.description, displayOrder: c.displayOrder }); 
                          setIsModalOpen(true); 
                        }}>Edit</button>
                        <button 
                          className={`btn-delete-sm ${isUsed ? 'disabled' : ''}`} 
                          onClick={() => !isUsed && handleHardDelete(c)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content item-modal-xl">
            <h2>{editCat ? "Update Category" : "New Category"}</h2>
            <div className="form-scroll-area">
                <label>Name *</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                
                <label>Description</label>
                <textarea rows={3} className="custom-textarea" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                
                <label>Display Order</label>
                <input type="number" value={formData.displayOrder} onChange={e => setFormData({...formData, displayOrder: Number(e.target.value)})} />
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setIsModalOpen(false)}>Cancel</button>
              <button className="btn-save" onClick={handleSave}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Category;