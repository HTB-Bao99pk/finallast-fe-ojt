import { useEffect, useState } from "react";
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

  useEffect(() => { 
    if (warehouseId) loadData(); 
  }, [warehouseId]);

  const loadData = async () => {
    try {
      const [resCats, resItems] = await Promise.all([
        getCategories(Number(warehouseId)),
        getItemsByWarehouse(Number(warehouseId))
      ]);

      const categoryArray = resCats?.data?.data || resCats?.data || [];
      const itemArray = resItems?.data?.data || resItems?.data || [];

      // FIX: Chỉ hiển thị những danh mục không phải INACTIVE
      const activeCats = Array.isArray(categoryArray) 
        ? categoryArray.filter((c: any) => c.status !== "INACTIVE") 
        : [];

      setCategories(activeCats);
      setItems(Array.isArray(itemArray) ? itemArray : []);
    } catch (error) {
      console.error("Load data failed:", error);
    }
  };

  const handleSave = async () => {
    if (!formData.name) return;
    try {
      if (editCat) {
        // FIX LỖI 400: Gửi đủ các trường theo CategoryUpdateRequestDto
        const updatePayload = {
          name: formData.name,
          description: formData.description || "",
          displayOrder: Number(formData.displayOrder) || 0,
          status: editCat.status || "ACTIVE" // Bắt buộc phải có status
        };
        await updateCategory(editCat.id, updatePayload);
      } else {
        // Tạo mới theo CategoryRequestDto
        const createPayload = {
          name: formData.name,
          description: formData.description || "",
          displayOrder: Number(formData.displayOrder) || 0,
          warehouseId: Number(warehouseId)
        };
        await createCategory(createPayload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      console.error("Save error:", err.response?.data);
      alert(err.response?.data?.message || "Lỗi khi lưu danh mục (400). Hãy kiểm tra lại các trường bắt buộc.");
    }
  };

  const handleHardDelete = async (c: any) => {
    const isUsed = items.some(item => item.categoryName === c.name || item.catergoryName === c.name);
    
    if (isUsed) {
      alert("Không thể xóa! Danh mục này đang chứa sản phẩm.");
      return;
    }

    if (window.confirm(`Bạn có chắc chắn muốn xóa danh mục: ${c.name}?`)) {
      try {
        await deleteCategory(c.id);
        loadData(); // Load lại để filter sẽ tự loại bỏ bản ghi INACTIVE
      } catch (err: any) {
        alert(err.response?.data?.message || "Lỗi khi xóa danh mục.");
      }
    }
  };

  return (
    <div className="category-page-wrapper">
      <div className="top-nav-bar">
        <button className="btn-back-link" onClick={() => navigate("/admin/warehouse/list")}>
          ← Back to Warehouses
        </button>
      </div>

      <div className="item-tab-header">
        <button className="tab-btn" onClick={() => navigate(`/admin/warehouse/item?warehouseId=${warehouseId}`)}>Items</button>
        <button className="tab-btn active">Categories</button>
        <button
          className="tab-btn"
          onClick={() =>
            navigate(
              `/admin/warehouse/request?warehouseId=${warehouseId}&tab=franchise`,
            )
          }
        >
          Request Franchies
        </button>
        <button
          className="tab-btn"
          onClick={() =>
            navigate(
              `/admin/warehouse/request?warehouseId=${warehouseId}&tab=supplier`,
            )
          }
        >
          Request Supplier
        </button>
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
                <th>Category Name</th>
                <th>Description</th>
                <th style={{ width: '150px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => {
                const isUsed = items.some(item => item.categoryName === c.name || item.catergoryName === c.name);
                return (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.description || "—"}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-edit-sm" onClick={() => { 
                          setEditCat(c); 
                          setFormData({ 
                            name: c.name, 
                            description: c.description || "", 
                            displayOrder: c.displayOrder || 0 
                          }); 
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
