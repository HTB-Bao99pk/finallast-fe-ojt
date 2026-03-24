import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Edit,
  Package,
  Filter,
  History,
} from "lucide-react";

import {
  getSupplierById,
  getProductsBySupplierId,
  updateSupplierProduct,
} from "../../services/supplierService";
import "./SupplierDetail.css";

// Định nghĩa Interface cho Supplier
interface Supplier {
  id: string | number;
  name: string;
  status: string;
  [key: string]: unknown; // Dành cho các field khác chưa cần dùng trực tiếp
}

// Định nghĩa Interface cho Product của Supplier
interface SupplierProduct {
  id: string | number;
  productId: string | number;
  price: number | string;
  deliveryDateTimes: number | string;
  isActive: boolean;
}

// Định nghĩa interface cho filter params
interface FetchProductParams {
  page: number;
  size: number;
  isActive: boolean | null;
}

export default function SupplierDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [products, setProducts] = useState<SupplierProduct[]>([]);
  const [productLoading, setProductLoading] = useState<boolean>(false);
  const [filterActive, setFilterActive] = useState<string>("");

  // State cho Modal chỉnh sửa
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<SupplierProduct | null>(null);

  const fetchProducts = useCallback(async (params: FetchProductParams) => {
    if (!id) return;
    setProductLoading(true);
    try {
      const data = await getProductsBySupplierId(id, params);
      setProducts(data.content || []);
    } catch (error) {
      console.error("Fetch products failed:", error);
    } finally {
      setProductLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const fetchSupplierAndProducts = async () => {
      if (!id) return;
      try {
        const supplierData = await getSupplierById(id);
        setSupplier(supplierData);
        await fetchProducts({ page: 0, size: 10, isActive: null });
      } catch (err) {
        console.error("Fetch data failed:", err);
      } finally {
        setLoading(false);
      }
    };

    void fetchSupplierAndProducts();
  }, [id, fetchProducts]);

  const handleFilterChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setFilterActive(val);
    void fetchProducts({
      page: 0,
      size: 10,
      isActive: val === "" ? null : val === "true",
    });
  };

  // Hàm xử lý cập nhật sản phẩm
  const handleUpdateProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!id || !editingProduct) return;

    try {
      const updateData = {
        price: Number(editingProduct.price),
        deliveryDateTimes: Number(editingProduct.deliveryDateTimes),
        isActive: editingProduct.isActive,
      };

      await updateSupplierProduct(id, editingProduct.productId, updateData);

      void fetchProducts({ 
        page: 0, 
        size: 10, 
        isActive: filterActive === "" ? null : filterActive === "true" 
      });
      setIsEditModalOpen(false);
      alert("Update product successfully!");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to update product");
    }
  };

  if (loading)
    return <div className="supplier-detail-state">Loading supplier detail...</div>;
  if (!supplier)
    return <div className="supplier-detail-state supplier-detail-error">Supplier not found</div>;

  const renderStatusClass = (status: string) => {
    if (status === "APPROVED") return "status-approved";
    if (status === "PENDING") return "status-pending";
    if (status === "SUSPENDED") return "status-suspended";
    if (status === "REJECTED") return "status-rejected";
    return "status-default";
  };

  return (
    <div className="supplier-detail-page">
      {/* Header và Thông tin Supplier */}
      <div className="supplier-detail-header">
        <div className="supplier-detail-header-left">
          <Link
            to="/admin/suppliers"
            className="supplier-back-btn"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="supplier-detail-title-wrap">
            <div className="supplier-detail-title-row">
              <h1 className="supplier-detail-title">{supplier.name}</h1>
              <span
                className={`supplier-status-badge ${renderStatusClass(supplier.status)}`}
              >
                {supplier.status}
              </span>
            </div>
            <p className="supplier-detail-subtitle">Supplier ID: {supplier.id}</p>
          </div>
        </div>
        <div className="supplier-detail-header-actions">
          <button
            onClick={() => navigate(`/admin/suppliers/update/${supplier.id}`)}
            className="supplier-btn supplier-btn-primary"
          >
            <Edit size={16} /> Edit Supplier
          </button>
          {/* Fix nhẹ lỗi chính tả adnin -> admin ở đường dẫn History */}
          <button
            onClick={() => navigate(`/admin/suppliers/${id}/audit`)}
            className="supplier-btn supplier-btn-secondary"
          >
            <History size={16} /> View History
          </button>
        </div>
      </div>
      
      {/* Bảng sản phẩm */}
      <div className="supplier-products-card">
        <div className="supplier-products-head">
          <div className="supplier-products-title">
            <Package size={18} />
            <h3>Product Quotations</h3>
          </div>
          <div className="supplier-products-filter">
            <Filter size={16} />
            <select
              value={filterActive}
              onChange={handleFilterChange}
              className="supplier-filter-select"
            >
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>

        <div className="supplier-products-table-wrap">
          {productLoading ? (
             <div className="supplier-products-loading">Loading products...</div>
          ) : (
            <table className="supplier-products-table">
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>Price (VND)</th>
                  <th>Delivery</th>
                  <th>Status</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="supplier-products-empty">
                      No products found.
                    </td>
                  </tr>
                ) : (
                  products.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <Link
                          to={`/admin/suppliers/compare/${item.productId}`}
                          className="supplier-compare-link"
                        >
                          {item.productId}
                          <span className="supplier-compare-badge">
                            Compare
                          </span>
                        </Link>
                      </td>
                      <td>
                        {new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(Number(item.price))}
                      </td>
                      <td>{item.deliveryDateTimes} days</td>
                      <td>
                        <span
                          className={`supplier-product-status ${item.isActive ? "active" : "inactive"}`}
                        >
                          {item.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="text-center">
                        <button
                          onClick={() => {
                            setEditingProduct(item);
                            setIsEditModalOpen(true);
                          }}
                          className="supplier-edit-icon-btn"
                        >
                          <Edit size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* MODAL CẬP NHẬT GIÁ */}
      {isEditModalOpen && editingProduct && (
        <div className="supplier-modal-overlay">
          <div className="supplier-modal">
            <h3>Update Quotation</h3>
            <form onSubmit={handleUpdateProduct} className="supplier-modal-form">
              <div className="supplier-form-group">
                <label>Price (VND)</label>
                <input
                  type="number"
                  className="supplier-input"
                  value={editingProduct.price}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setEditingProduct({
                      ...editingProduct,
                      price: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <div className="supplier-form-group">
                <label>Delivery (Days)</label>
                <input
                  type="number"
                  className="supplier-input"
                  value={editingProduct.deliveryDateTimes}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setEditingProduct({
                      ...editingProduct,
                      deliveryDateTimes: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <div className="supplier-checkbox-row">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={editingProduct.isActive}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setEditingProduct({
                      ...editingProduct,
                      isActive: e.target.checked,
                    })
                  }
                />
                <label htmlFor="isActive">Active for sale</label>
              </div>
              <div className="supplier-modal-actions">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="supplier-btn supplier-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="supplier-btn supplier-btn-primary"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}