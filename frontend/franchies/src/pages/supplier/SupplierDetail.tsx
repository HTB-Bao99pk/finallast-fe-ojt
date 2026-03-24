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
  updateSupplierProductQuotation,
} from "../../api/supplierApi";
import "./SupplierDetail.css";

// Định nghĩa Interface cho Supplier
interface Supplier {
  id: string | number;
  contactEmail?: string;
  phone?: string;
  materialType?: string;
  taxCode?: string;
  address?: string;
  region?: string;
  rating?: number;
  createAt?: string;
  updateAt?: string;
  name: string;
  status: string;
  [key: string]: unknown; // Dành cho các field khác chưa cần dùng trực tiếp
}

// Định nghĩa Interface cho Product của Supplier
interface SupplierProduct {
  id: string | number;
  productId: string | number | null;
  name: string;
  unit: string;
  description?: string | null;
  pricePerUnit: number | string;
  minOrderQuantity: number | string;
  leadTimeDays: number | string;
  isDeleted: boolean;
  updateAt?: string | null;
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

    const hiddenProductId = editingProduct.productId ?? editingProduct.id;

    if (!hiddenProductId) {
      alert("Missing productId. Unable to update this quotation.");
      return;
    }

    try {
      const updateData = {
        name: editingProduct.name || "",
        unit: editingProduct.unit || "",
        description: editingProduct.description || "",
        pricePerUnit: Number(editingProduct.pricePerUnit),
        productId: String(hiddenProductId),
        minOrderQuantity: Number(editingProduct.minOrderQuantity),
        leadTimeDays: Number(editingProduct.leadTimeDays),
      };

      await updateSupplierProductQuotation(id, updateData);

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

  const formatDateTime = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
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

      <div className="supplier-info-card">
        <h3 className="supplier-info-title">Supplier Information</h3>
        <div className="supplier-info-grid">
          <div className="supplier-info-item">
            <span className="supplier-info-label">Company Name</span>
            <span className="supplier-info-value">{supplier.name || "-"}</span>
          </div>

          <div className="supplier-info-item">
            <span className="supplier-info-label">Contact Email</span>
            <span className="supplier-info-value">{supplier.contactEmail || "-"}</span>
          </div>

          <div className="supplier-info-item">
            <span className="supplier-info-label">Phone</span>
            <span className="supplier-info-value">{supplier.phone || "-"}</span>
          </div>

          <div className="supplier-info-item">
            <span className="supplier-info-label">Material Type</span>
            <span className="supplier-info-value">{supplier.materialType || "-"}</span>
          </div>

          <div className="supplier-info-item">
            <span className="supplier-info-label">Tax Code</span>
            <span className="supplier-info-value">{supplier.taxCode || "-"}</span>
          </div>

          <div className="supplier-info-item">
            <span className="supplier-info-label">Region</span>
            <span className="supplier-info-value">{supplier.region || "-"}</span>
          </div>

          <div className="supplier-info-item supplier-info-item-full">
            <span className="supplier-info-label">Address</span>
            <span className="supplier-info-value">{supplier.address || "-"}</span>
          </div>

          <div className="supplier-info-item">
            <span className="supplier-info-label">Rating</span>
            <span className="supplier-info-value">{typeof supplier.rating === "number" ? supplier.rating : "-"}</span>
          </div>

          <div className="supplier-info-item">
            <span className="supplier-info-label">Created At</span>
            <span className="supplier-info-value">
              {supplier.createAt ? formatDateTime(supplier.createAt) : "-"}
            </span>
          </div>

          <div className="supplier-info-item">
            <span className="supplier-info-label">Updated At</span>
            <span className="supplier-info-value">
              {supplier.updateAt ? formatDateTime(supplier.updateAt) : "-"}
            </span>
          </div>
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
                  <th>Name</th>
                  <th>Unit</th>
                  <th>Price / Unit (VND)</th>
                  <th>Min Order Qty</th>
                  <th>Lead Time</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Updated At</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="supplier-products-empty">
                      No products found.
                    </td>
                  </tr>
                ) : (
                  products.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div>{item.name || "-"}</div>
                        {item.productId ? (
                          <Link
                            to={`/admin/suppliers/compare/${item.productId}`}
                            className="supplier-compare-link"
                          >
                            {item.productId}
                            <span className="supplier-compare-badge">
                              Compare
                            </span>
                          </Link>
                        ) : null}
                      </td>
                      <td>{item.unit || "-"}</td>
                      <td>
                        {new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(Number(item.pricePerUnit))}
                      </td>
                      <td>{item.minOrderQuantity ?? "-"}</td>
                      <td>{item.leadTimeDays} days</td>
                      <td>{item.description || "-"}</td>
                      <td>
                        <span
                          className={`supplier-product-status ${item.isDeleted ? "inactive" : "active"}`}
                        >
                          {item.isDeleted ? "Inactive" : "Active"}
                        </span>
                      </td>
                      <td>{item.updateAt ? formatDateTime(item.updateAt) : "-"}</td>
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
              <input
                type="hidden"
                value={String(editingProduct.productId ?? editingProduct.id ?? "")}
                readOnly
              />

              <div className="supplier-form-group">
                <label>Name</label>
                <input
                  type="text"
                  className="supplier-input"
                  value={editingProduct.name}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setEditingProduct({
                      ...editingProduct,
                      name: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="supplier-form-group">
                <label>Unit</label>
                <input
                  type="text"
                  className="supplier-input"
                  value={editingProduct.unit}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setEditingProduct({
                      ...editingProduct,
                      unit: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="supplier-form-group">
                <label>Description</label>
                <input
                  type="text"
                  className="supplier-input"
                  value={editingProduct.description || ""}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="supplier-form-group">
                <label>Price (VND)</label>
                <input
                  type="number"
                  className="supplier-input"
                  value={editingProduct.pricePerUnit}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setEditingProduct({
                      ...editingProduct,
                      pricePerUnit: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="supplier-form-group">
                <label>Min Order Quantity</label>
                <input
                  type="number"
                  min={1}
                  className="supplier-input"
                  value={editingProduct.minOrderQuantity}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setEditingProduct({
                      ...editingProduct,
                      minOrderQuantity: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="supplier-form-group">
                <label>Lead Time (Days)</label>
                <input
                  type="number"
                  min={1}
                  max={365}
                  className="supplier-input"
                  value={editingProduct.leadTimeDays}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setEditingProduct({
                      ...editingProduct,
                      leadTimeDays: e.target.value,
                    })
                  }
                  required
                />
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