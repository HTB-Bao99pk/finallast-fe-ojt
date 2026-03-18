import { type ChangeEvent, type FormEvent, useMemo, useState } from "react";
import {
  ArrowLeft,
  BadgeDollarSign,
  Bell,
  Box,
  Boxes,
  LogOut,
  Save,
  Search,
  TimerReset,
} from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { createSupplierProduct } from "../../api/supplierApi";
import { useAuth } from "../../contexts";
import "./ProductManagement.css";
import "./CreateSupplierProduct.css";

interface CreateProductFormState {
  productId: string;
  price: string;
  deliveryDateTimes: string;
}

const DEFAULT_FORM: CreateProductFormState = {
  productId: "",
  price: "",
  deliveryDateTimes: "1",
};

export default function CreateSupplierProduct() {
  const navigate = useNavigate();
  const location = useLocation();
  const { supplierId } = useParams<{ supplierId: string }>();
  const { currentUser } = useAuth();

  const [form, setForm] = useState<CreateProductFormState>(DEFAULT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const actionUser = currentUser?.username ?? "admin_user";
  const userName = currentUser?.username || "Supplier Portal";
  const userRole = currentUser?.role || "Supplier";
  const isAdminPath = location.pathname.startsWith("/admin/");

  const avatarText = useMemo(() => {
    const text = String(userName || "SP")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((item) => item.charAt(0).toUpperCase())
      .join("");

    return text || "SP";
  }, [userName]);

  const backPath = useMemo(() => {
    if (!supplierId) {
      return "/";
    }

    return isAdminPath
      ? `/admin/suppliers/${supplierId}/products`
      : `/supplier/${supplierId}/products`;
  }, [isAdminPath, supplierId]);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!supplierId) {
      setErrorMessage("Missing supplierId in URL.");
      return;
    }

    const price = Number(form.price);
    const deliveryDateTimes = Number(form.deliveryDateTimes);

    if (!form.productId.trim()) {
      setErrorMessage("Product ID is required.");
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      setErrorMessage("Price must be a valid number and >= 0.");
      return;
    }

    if (!Number.isFinite(deliveryDateTimes) || deliveryDateTimes < 1) {
      setErrorMessage("Delivery Date Times must be >= 1.");
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage("");
      setSuccessMessage("");

      await createSupplierProduct(
        supplierId,
        {
          productId: form.productId.trim(),
          price,
          deliveryDateTimes,
        },
        actionUser
      );

      setSuccessMessage("Product created successfully.");
      setTimeout(() => navigate(backPath), 900);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Create product failed.");
    } finally {
      setSubmitting(false);
    }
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
          <button type="button" className="spm-nav-item active" onClick={() => navigate(backPath)}>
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
            <Search size={14} />
            <input type="text" placeholder="Search products..." readOnly />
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
          <div className="csp-page">
            <header className="csp-header">
              <button type="button" className="csp-back-btn" onClick={() => navigate(backPath)}>
                <ArrowLeft size={18} />
              </button>

              <div className="csp-title-wrap">
                <h1 className="csp-title">Create Supplier Product</h1>
                <p className="csp-subtitle">Supplier ID: {supplierId ?? "-"}</p>
              </div>
            </header>

            <section className="csp-card">
              <div className="csp-card-head">
                <h2>Add New Product Quotation</h2>
                <p>Fill exactly the required fields to create supplier product mapping.</p>
              </div>

              {errorMessage ? <div className="csp-alert csp-alert-error">{errorMessage}</div> : null}
              {successMessage ? <div className="csp-alert csp-alert-success">{successMessage}</div> : null}

              <form className="csp-form" onSubmit={handleSubmit}>
                <label className="csp-field csp-field-full">
                  <span>Product ID</span>
                  <div className="csp-input-wrap">
                    <Boxes size={16} className="csp-input-icon" />
                    <input
                      type="text"
                      name="productId"
                      value={form.productId}
                      onChange={handleInputChange}
                      placeholder="VD: COFFEE_BEAN_001"
                      required
                    />
                  </div>
                </label>

                <label className="csp-field">
                  <span>Price</span>
                  <div className="csp-input-wrap">
                    <BadgeDollarSign size={16} className="csp-input-icon" />
                    <input
                      type="number"
                      name="price"
                      min={0}
                      step="0.01"
                      value={form.price}
                      onChange={handleInputChange}
                      placeholder="0"
                      required
                    />
                  </div>
                </label>

                <label className="csp-field">
                  <span>Delivery Date Times</span>
                  <div className="csp-input-wrap">
                    <TimerReset size={16} className="csp-input-icon" />
                    <input
                      type="number"
                      name="deliveryDateTimes"
                      min={1}
                      step="1"
                      value={form.deliveryDateTimes}
                      onChange={handleInputChange}
                      placeholder="1"
                      required
                    />
                  </div>
                </label>

                <div className="csp-actions">
                  <button
                    type="button"
                    className="csp-btn csp-btn-ghost"
                    onClick={() => navigate(backPath)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="csp-btn csp-btn-primary" disabled={submitting}>
                    <Save size={15} />
                    {submitting ? "Creating..." : "Create Product"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        </main>
      </section>
    </div>
  );
}
