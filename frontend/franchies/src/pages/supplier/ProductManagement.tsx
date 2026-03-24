// Đường dẫn file: src/pages/supplier/ProductManagement.tsx

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { getProductsBySupplierId, searchSupplierProducts, updateSupplierProduct } from "../../api/supplierApi";
import { useAuth } from "../../context/AuthContext";
import "./ProductManagement.css";

const PAGE_SIZE = 10;

interface ProductFilterState {
  keyword: string;
  minPrice: string;
  maxPrice: string;
  deliveryDateTimes: string;
  isActive: string;
  sort: string;
}

interface ProductItem {
  id: string | number;
  productId: string | number;
  supplierId: string | number;
  name: string;
  unit: string;
  pricePerUnit: number | string;
  leadTimeDays: number | string | null;
  minOrderQuantity: number | string;
  isActive: boolean;
}

const DEFAULT_FILTERS: ProductFilterState = {
  keyword: "",
  minPrice: "",
  maxPrice: "",
  deliveryDateTimes: "",
  isActive: "",
  sort: "updateAt,desc",
};

export default function ProductManagement() {
  const navigate = useNavigate();
  const location = useLocation();
  const { supplierId: supplierIdParam } = useParams<{ supplierId: string }>();
  const { currentUser } = useAuth();

  const normalizedRole = String(currentUser?.role || "").trim().toUpperCase().replace(/^ROLE_/, "");
  const isAdminView = normalizedRole === "ADMIN" && !supplierIdParam;
  const supplierId = supplierIdParam || (normalizedRole === "SUPPLIER" ? (currentUser?.supplierId || currentUser?.id) : undefined);

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [filters, setFilters] = useState<ProductFilterState>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<ProductFilterState>(DEFAULT_FILTERS);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editDeliveryDateTimes, setEditDeliveryDateTimes] = useState("1");
  const [editIsActive, setEditIsActive] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);

  const formatPrice = (value: number | string | null | undefined) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(Number(value) || 0);

  const loadProducts = useCallback(
    async (pageNumber = 0, selectedFilters: ProductFilterState = DEFAULT_FILTERS) => {
      if (!isAdminView && !supplierId) {
        setErrorMessage("Missing supplierId. Please open this page with /supplier/products/:supplierId");
        setProducts([]);
        setPage(0);
        setTotalPages(0);
        return;
      }

      try {
        setLoading(true);
        setErrorMessage("");

        const [sortBy = "createAt", sortDirRaw = "desc"] = selectedFilters.sort.split(",");
        const sortDir = String(sortDirRaw).toLowerCase() === "asc" ? "asc" : "desc";
        const normalizedKeyword = selectedFilters.keyword.trim();

        const hasAdvancedFilters =
          normalizedKeyword !== "" ||
          selectedFilters.minPrice !== "" ||
          selectedFilters.maxPrice !== "" ||
          selectedFilters.deliveryDateTimes !== "" ||
          selectedFilters.isActive !== "" ||
          selectedFilters.sort !== DEFAULT_FILTERS.sort;

        if (!isAdminView && supplierId && !hasAdvancedFilters) {
          const result = await getProductsBySupplierId(supplierId, {
            page: pageNumber,
            size: PAGE_SIZE,
          });

          setProducts(Array.isArray(result?.content) ? result.content : []);
          setTotalPages(typeof result?.totalPages === "number" ? result.totalPages : 0);
          setPage(typeof result?.number === "number" ? result.number : pageNumber);
          return;
        }

        const result = await searchSupplierProducts({
          productId: normalizedKeyword !== "" ? normalizedKeyword : undefined,
          supplierId: supplierId ?? undefined,
          minPrice: selectedFilters.minPrice !== "" ? selectedFilters.minPrice : undefined,
          maxPrice: selectedFilters.maxPrice !== "" ? selectedFilters.maxPrice : undefined,
          deliveryDateTimes:
            selectedFilters.deliveryDateTimes !== ""
              ? selectedFilters.deliveryDateTimes
              : undefined,
          isActive:
            selectedFilters.isActive === ""
              ? undefined
              : String(selectedFilters.isActive) === "true",
          page: pageNumber,
          size: PAGE_SIZE,
          sortBy,
          sortDir,
        });

        setProducts(Array.isArray(result?.content) ? result.content : []);
        setTotalPages(typeof result?.totalPages === "number" ? result.totalPages : 0);
        setPage(typeof result?.number === "number" ? result.number : pageNumber);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to fetch supplier products."
        );
        setProducts([]);
        setTotalPages(0);
        setPage(0);
      } finally {
        setLoading(false);
      }
    },
    [isAdminView, supplierId]
  );

  useEffect(() => {
    void loadProducts(0, DEFAULT_FILTERS);
  }, [loadProducts]);

  const handleSearch = () => {
    const nextFilters = { ...filters };
    setAppliedFilters(nextFilters);
    void loadProducts(0, nextFilters);
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 0 || nextPage >= totalPages || loading) {
      return;
    }

    void loadProducts(nextPage, appliedFilters);
  };

  const handleToggleStatus = async (product: ProductItem) => {
    const targetSupplierId = supplierId ?? product.supplierId;
    if (!targetSupplierId) return;

    const nextStatus = !product.isActive;
    const actionText = nextStatus ? "enable" : "disable";

    if (!window.confirm(`Are you sure you want to ${actionText} this product?`)) {
      return;
    }

    try {
      // Gọi API với dataBody gửi lên cho Update (sửa lại theo DTO backend nếu backend mong đợi tên biến khác, mặc định DTO đang lấy price và deliveryDateTimes trong request update)
      await updateSupplierProduct(targetSupplierId, product.productId, {
        price: Number(product.pricePerUnit),
        deliveryDateTimes: Number(product.leadTimeDays),
        isActive: nextStatus,
      });

      await loadProducts(page, appliedFilters);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Update product failed.");
    }
  };

  const openEditModal = (product: ProductItem) => {
    setEditingProduct(product);
    setEditPrice(String(product.pricePerUnit ?? ""));
    setEditDeliveryDateTimes(String(product.leadTimeDays ?? 1));
    setEditIsActive(Boolean(product.isActive));
  };

  const closeEditModal = () => {
    setEditingProduct(null);
    setSavingEdit(false);
  };

  const handleEditSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!editingProduct) {
      return;
    }

    const targetSupplierId = supplierId ?? editingProduct.supplierId;
    if (!targetSupplierId) {
      setErrorMessage("Missing supplierId for this product.");
      return;
    }

    const nextPrice = Number(editPrice);
    const nextDeliveryDateTimes = Number(editDeliveryDateTimes);

    if (!Number.isFinite(nextPrice) || nextPrice < 0) {
      setErrorMessage("Price must be a valid number and >= 0.");
      return;
    }

    if (!Number.isFinite(nextDeliveryDateTimes) || nextDeliveryDateTimes < 1) {
      setErrorMessage("Delivery Date Times must be >= 1.");
      return;
    }

    try {
      setSavingEdit(true);
      setErrorMessage("");

      await updateSupplierProduct(targetSupplierId, editingProduct.productId, {
        price: nextPrice,
        deliveryDateTimes: nextDeliveryDateTimes,
        isActive: editIsActive,
      });

      closeEditModal();
      await loadProducts(page, appliedFilters);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Update product failed.");
      setSavingEdit(false);
    }
  };

  const handleEditPriceChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEditPrice(event.target.value);
  };

  const handleEditDeliveryChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEditDeliveryDateTimes(event.target.value);
  };

  const handleEditStatusChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setEditIsActive(event.target.value === "true");
  };

  const handleAddProduct = () => {
    if (isAdminView) {
      setErrorMessage("Admin global view has no single supplier context. Open a supplier detail page to add product.");
      return;
    }

    if (!supplierId) {
      setErrorMessage("Missing supplierId. Please open this page with /supplier/:supplierId/products");
      return;
    }

    const createPath = location.pathname.startsWith("/admin/")
      ? `/admin/suppliers/${supplierId}/products/create`
      : `/supplier/products/create`;

    navigate(createPath);
  };

  return (
    <div className="spm-layout">
      <section className="spm-main">
        <main className="spm-content">
          <div className="spm-title-row">
            <h1 className="spm-title">Product Management</h1>
            <button type="button" className="spm-add-btn" onClick={handleAddProduct}>
              <Plus size={15} />
              Add Product
            </button>
          </div>

          {errorMessage ? <div className="spm-error">{errorMessage}</div> : null}

          <section className="spm-search-card">
            <input
              type="text"
              value={filters.keyword}
              onChange={(event) => setFilters({ ...filters, keyword: event.target.value })}
              placeholder={isAdminView ? "Search by productId (all suppliers)..." : "Search by productId or supplierId..."}
            />
            <button type="button" onClick={handleSearch}>Search</button>
          </section>

          <section className="spm-table-card">
            <div className="spm-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ProductId</th>
                    <th>Product Name</th>
                    <th>Price/Unit</th>
                    <th>Lead Time</th>
                    <th>Min Order Qty</th>
                    <th>Status</th>
                    <th className="actions">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="empty">Loading...</td>
                    </tr>
                  ) : products.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="empty">No products found</td>
                    </tr>
                  ) : (
                    products.map((item) => (
                      <tr key={item.id ?? item.productId}>
                        <td>{item.productId}</td>
                        <td>
                          <div>{item.name}</div>
                          <div style={{fontSize: '0.85em', color: '#666'}}>Unit: {item.unit}</div>
                        </td>
                        <td>{formatPrice(item.pricePerUnit)}</td>
                        <td>{item.leadTimeDays ?? "-"} Days</td>
                        <td>{item.minOrderQuantity ?? "-"}</td>
                        <td>
                          <span className={`spm-status ${item.isActive ? "active" : "inactive"}`}>
                            {item.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="actions">
                          <div className="spm-actions-inline">
                            <button
                              type="button"
                              className="spm-action-btn edit"
                              onClick={() => openEditModal(item)}
                              disabled={loading || savingEdit}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className={`spm-action-btn ${item.isActive ? "danger" : "safe"}`}
                              onClick={() => {
                                void handleToggleStatus(item);
                              }}
                              disabled={loading || savingEdit}
                            >
                              {item.isActive ? "Disable" : "Enable"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="spm-pagination">
              <button
                type="button"
                disabled={page === 0 || loading}
                onClick={() => handlePageChange(page - 1)}
              >
                Previous
              </button>

              <span>Page {totalPages === 0 ? 0 : page + 1} / {totalPages}</span>

              <button
                type="button"
                disabled={loading || totalPages === 0 || page + 1 >= totalPages}
                onClick={() => handlePageChange(page + 1)}
              >
                Next
              </button>
            </div>
          </section>

          {editingProduct ? (
            <div className="spm-modal-overlay" role="dialog" aria-modal="true">
              <div className="spm-modal-card">
                <div className="spm-modal-head">
                  <h3>Edit Product</h3>
                  <p>Supplier ID: {supplierId}</p>
                </div>

                <form className="spm-modal-form" onSubmit={handleEditSubmit}>
                  <label className="spm-modal-field">
                    <span>Product ID</span>
                    <input type="text" value={String(editingProduct.productId)} disabled />
                  </label>

                  <label className="spm-modal-field">
                    <span>Price (VND)</span>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={editPrice}
                      onChange={handleEditPriceChange}
                      required
                    />
                  </label>

                  <label className="spm-modal-field">
                    <span>Lead Time (Days)</span>
                    <input
                      type="number"
                      min={1}
                      step="1"
                      value={editDeliveryDateTimes}
                      onChange={handleEditDeliveryChange}
                      required
                    />
                  </label>

                  <label className="spm-modal-field">
                    <span>Status</span>
                    <select value={String(editIsActive)} onChange={handleEditStatusChange}>
                      <option value="true">Active</option>
                      <option value="false">Inactive</option>
                    </select>
                  </label>

                  <div className="spm-modal-actions">
                    <button
                      type="button"
                      className="spm-modal-btn ghost"
                      onClick={closeEditModal}
                      disabled={savingEdit}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="spm-modal-btn primary" disabled={savingEdit}>
                      {savingEdit ? "Saving..." : "Save"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : null}
        </main>
      </section>
    </div>
  );
}