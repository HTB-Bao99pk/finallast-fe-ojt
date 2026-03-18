import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Bell, Box, LogOut, Plus } from "lucide-react";
import { searchSupplierProducts, updateSupplierProduct } from "../../api/supplierApi";
import { useAuth } from "../../contexts";
import "./ProductManagement.css";

const PAGE_SIZE = 5;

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
  price: number | string;
  deliveryDateTimes: number | string | null;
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

  const supplierId = supplierIdParam || currentUser?.id;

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

  const userName = currentUser?.username || "Supplier Portal";
  const userRole = currentUser?.role || "Supplier";

  const avatarText = useMemo(() => {
    const text = String(userName || "SP")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((item) => item.charAt(0).toUpperCase())
      .join("");

    return text || "SP";
  }, [userName]);

  const formatPrice = (value: number | string | null | undefined) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(Number(value) || 0);

  const loadProducts = useCallback(
    async (pageNumber = 0, selectedFilters: ProductFilterState = DEFAULT_FILTERS) => {
      if (!supplierId) {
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

        const result = await searchSupplierProducts({
          productId: normalizedKeyword !== "" ? normalizedKeyword : undefined,
          supplierId,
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
    [supplierId]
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
    if (!supplierId) return;

    const nextStatus = !product.isActive;
    const actionText = nextStatus ? "enable" : "disable";

    if (!window.confirm(`Are you sure you want to ${actionText} this product?`)) {
      return;
    }

    try {
      await updateSupplierProduct(supplierId, product.productId, {
        price: Number(product.price),
        deliveryDateTimes: Number(product.deliveryDateTimes),
        isActive: nextStatus,
      });

      await loadProducts(page, appliedFilters);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Update product failed.");
    }
  };

  const openEditModal = (product: ProductItem) => {
    setEditingProduct(product);
    setEditPrice(String(product.price ?? ""));
    setEditDeliveryDateTimes(String(product.deliveryDateTimes ?? 1));
    setEditIsActive(Boolean(product.isActive));
  };

  const closeEditModal = () => {
    setEditingProduct(null);
    setSavingEdit(false);
  };

  const handleEditSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!supplierId || !editingProduct) {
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

      await updateSupplierProduct(supplierId, editingProduct.productId, {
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
    if (!supplierId) {
      setErrorMessage("Missing supplierId. Please open this page with /supplier/:supplierId/products");
      return;
    }

    const createPath = location.pathname.startsWith("/admin/")
      ? `/admin/suppliers/${supplierId}/products/create`
      : `/supplier/${supplierId}/products/create`;

    navigate(createPath);
  };

  return (
    <div className="spm-layout">
      <aside className="spm-sidebar">
        <div className="spm-brand">
          <span className="spm-brand-icon">
            <Box size={16} />
          </span>
          <div className="spm-brand-text">
            <p className="name">Capital Coffee</p>
            <p className="role">Supplier Portal</p>
          </div>
        </div>

        <nav className="spm-nav">
          <button type="button" className="spm-nav-item active">
            <Box size={14} />
            My Products
          </button>
        </nav>

        <button type="button" className="spm-logout" onClick={() => navigate(-1)}>
          <LogOut size={14} />
        </button>
      </aside>

      <section className="spm-main">
        <header className="spm-topbar">
          <div className="spm-topbar-search">
          </div>

          <div className="spm-topbar-user">
            <button className="spm-bell" type="button" aria-label="notifications">
              <Bell size={15} />
              <span className="dot" />
            </button>

            <div className="spm-user-info">
              <p className="name">{userName}</p>
              <p className="role">{userRole}</p>
            </div>

            <span className="spm-avatar">{avatarText}</span>
          </div>
        </header>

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
              placeholder="Search by productId or supplierId..."
            />
            <button type="button" onClick={handleSearch}>Search</button>
          </section>

          <section className="spm-table-card">
            <div className="spm-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ProductId</th>
                    <th>SupplierId</th>
                    <th>Price</th>
                    <th>Delivery Date Times</th>
                    <th>Status</th>
                    <th className="actions">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="empty">Loading...</td>
                    </tr>
                  ) : products.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="empty">No products found</td>
                    </tr>
                  ) : (
                    products.map((item) => (
                      <tr key={item.id ?? item.productId}>
                        <td>{item.productId}</td>
                        <td>{item.supplierId}</td>
                        <td>{formatPrice(item.price)}</td>
                        <td>{item.deliveryDateTimes ?? "-"}</td>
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
                    <span>Price</span>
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
                    <span>Delivery Date Times</span>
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
