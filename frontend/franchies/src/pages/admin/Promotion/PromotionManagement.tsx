import React, { useEffect, useMemo, useState } from "react";
import promotionService from "../../../services/PromotionService";
import type {
  Promotion,
  CreatePromotionRequest,
} from "../../../services/PromotionService";
import "./PromotionManagement.css";

type PromotionStatus = "DRAFT" | "ACTIVE" | "INACTIVE" | "EXPIRED";

interface PromotionFormData {
  franchiseId: number;
  name: string;
  description: string;
  discountType: string;
  startDate: string;
  endDate: string;
}

const defaultForm: PromotionFormData = {
  franchiseId: 0,
  name: "",
  description: "",
  discountType: "",
  startDate: "",
  endDate: "",
};

const formatDate = (dateString?: string) => {
  if (!dateString) return "--";
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return "--";
  return d.toLocaleDateString("vi-VN");
};

const toDateTimeLocal = (dateString?: string) => {
  if (!dateString) return "";
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => n.toString().padStart(2, "0");
  const y = d.getFullYear();
  const m = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const h = pad(d.getHours());
  const min = pad(d.getMinutes());
  return `${y}-${m}-${day}T${h}:${min}`;
};

const PromotionManagement: React.FC = () => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<Record<string, any> | null>(null);

  const [filterStatus, setFilterStatus] = useState<"ALL" | PromotionStatus>("ALL");
  const [filterFranchise, setFilterFranchise] = useState<"ALL" | number>("ALL");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<PromotionFormData>(defaultForm);
  const [submitting, setSubmitting] = useState(false);

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showCouponsModal, setShowCouponsModal] = useState(false);
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(null);
  const [promotionStats, setPromotionStats] = useState<Record<string, any> | null>(null);
  const [promotionCoupons, setPromotionCoupons] = useState<any[]>([]);

  const franchiseOptions = useMemo(() => {
    const ids = Array.from(new Set(promotions.map((p) => p.franchiseId))).sort((a, b) => a - b);
    return ids;
  }, [promotions]);

  const filteredPromotions = useMemo(() => {
    return promotions.filter((p) => {
      const byStatus = filterStatus === "ALL" || p.status === filterStatus;
      const byFranchise = filterFranchise === "ALL" || p.franchiseId === filterFranchise;
      return byStatus && byFranchise;
    });
  }, [promotions, filterStatus, filterFranchise]);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [promotionList, dashboardData] = await Promise.all([
        promotionService.getAllPromotions(),
        promotionService.getPromotionDashboard().catch(() => ({})),
      ]);
      setPromotions(Array.isArray(promotionList) ? promotionList : []);
      setDashboard(dashboardData ?? {});
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Khong the tai danh sach promotion");
      setPromotions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const resetForm = () => {
    setFormData(defaultForm);
    setEditingId(null);
  };

  const handleCreate = () => {
    resetForm();
    setShowModal(true);
  };

  const handleEdit = (promotion: Promotion) => {
    setEditingId(promotion.id);
    setFormData({
      franchiseId: promotion.franchiseId,
      name: promotion.name || "",
      description: promotion.description || "",
      discountType: promotion.discountType || "",
      startDate: toDateTimeLocal(promotion.startDate),
      endDate: toDateTimeLocal(promotion.endDate),
    });
    setShowModal(true);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "franchiseId" ? Number(value) || 0 : value,
    }));
  };

  const validateForm = () => {
    if (!formData.franchiseId || formData.franchiseId <= 0) return "Franchise ID phai lon hon 0";
    if (!formData.name.trim()) return "Ten promotion khong duoc de trong";
    if (!formData.description.trim()) return "Mo ta khong duoc de trong";
    if (!formData.discountType.trim()) return "Loai giam gia khong duoc de trong";
    if (!formData.startDate || !formData.endDate) return "Vui long nhap ngay bat dau va ket thuc";
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "Ngay khong hop le";
    if (start >= end) return "Ngay ket thuc phai sau ngay bat dau";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const payload: CreatePromotionRequest = {
        franchiseId: formData.franchiseId,
        name: formData.name.trim(),
        description: formData.description.trim(),
        discountType: formData.discountType.trim(),
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
      };

      if (editingId !== null) {
        await promotionService.updatePromotion(editingId, payload);
      } else {
        await promotionService.createPromotion(payload);
      }

      setShowModal(false);
      resetForm();
      await fetchAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Khong the luu promotion");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (promotion: Promotion) => {
    if (!confirm(`Ban co chac muon xoa promotion "${promotion.name}"?`)) return;
    try {
      await promotionService.deletePromotion(promotion.id);
      await fetchAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Khong the xoa promotion");
    }
  };

  const handleUpdateStatus = async (promotion: Promotion, newStatus: PromotionStatus) => {
    try {
      await promotionService.updatePromotionStatus(promotion.id, newStatus);
      await fetchAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Khong the cap nhat status");
    }
  };

  const handleViewDetail = async (promotion: Promotion) => {
    try {
      const detail = await promotionService.getPromotionById(promotion.id);
      setSelectedPromotion(detail ?? promotion);
      setShowDetailModal(true);
    } catch {
      setSelectedPromotion(promotion);
      setShowDetailModal(true);
    }
  };

  const handleViewStats = async (promotion: Promotion) => {
    try {
      const stats = await promotionService.getPromotionStats(promotion.id);
      setPromotionStats(stats ?? {});
      setSelectedPromotion(promotion);
      setShowStatsModal(true);
    } catch {
      setPromotionStats({});
      setSelectedPromotion(promotion);
      setShowStatsModal(true);
    }
  };

  const handleViewCoupons = async (promotion: Promotion) => {
    try {
      const coupons = await promotionService.getPromotionCoupons(promotion.id);
      setPromotionCoupons(Array.isArray(coupons) ? coupons : []);
      setSelectedPromotion(promotion);
      setShowCouponsModal(true);
    } catch {
      setPromotionCoupons([]);
      setSelectedPromotion(promotion);
      setShowCouponsModal(true);
    }
  };

  return (
    <div className="promotion-management">
      <div className="page-header">
        <div className="header-content">
          <h1>Quan Ly Promotion</h1>
          <p>Tao va quan ly chuong trinh khuyen mai</p>
        </div>
        <button className="btn-create" onClick={handleCreate}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Tao Promotion Moi
        </button>
      </div>

      {dashboard && (
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">#</div>
            <div className="stat-content">
              <div className="stat-value">{dashboard.totalPromotions ?? promotions.length}</div>
              <div className="stat-label">Tong Promotions</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">A</div>
            <div className="stat-content">
              <div className="stat-value">{dashboard.activePromotions ?? promotions.filter((p) => p.status === "ACTIVE").length}</div>
              <div className="stat-label">Dang Active</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">D</div>
            <div className="stat-content">
              <div className="stat-value">{dashboard.draftPromotions ?? promotions.filter((p) => p.status === "DRAFT").length}</div>
              <div className="stat-label">Draft</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">E</div>
            <div className="stat-content">
              <div className="stat-value">{dashboard.expiringSoon ?? promotions.filter((p) => p.status === "EXPIRED").length}</div>
              <div className="stat-label">Expired</div>
            </div>
          </div>
        </div>
      )}

      <div className="filters-bar">
        <div className="filter-group">
          <label>Trang thai:</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as "ALL" | PromotionStatus)}
          >
            <option value="ALL">Tat ca</option>
            <option value="DRAFT">DRAFT</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="EXPIRED">EXPIRED</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Franchise:</label>
          <select
            value={String(filterFranchise)}
            onChange={(e) =>
              setFilterFranchise(e.target.value === "ALL" ? "ALL" : Number(e.target.value))
            }
          >
            <option value="ALL">Tat ca</option>
            {franchiseOptions.map((id) => (
              <option key={id} value={id}>
                Franchise #{id}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading">Dang tai...</div>
      ) : filteredPromotions.length === 0 ? (
        <div className="empty-state">
          <p>Chua co promotion nao</p>
        </div>
      ) : (
        <div className="promotions-table-container">
          <table className="promotions-table">
            <thead>
              <tr>
                <th>Franchise ID</th>
                <th>Ten Promotion</th>
                <th>Mo Ta</th>
                <th>Loai</th>
                <th>Trang Thai</th>
                <th>Thoi Han</th>
                <th>Thao Tac</th>
              </tr>
            </thead>
            <tbody>
              {filteredPromotions.map((promotion) => (
                <tr key={promotion.id}>
                  <td>
                    <span className="discount-badge">#{promotion.franchiseId}</span>
                  </td>
                  <td>
                    <div className="promotion-name">{promotion.name}</div>
                  </td>
                  <td>
                    <div className="promotion-description">{promotion.description}</div>
                  </td>
                  <td>
                    <span className="discount-badge">{promotion.discountType || "N/A"}</span>
                  </td>
                  <td>
                    <select
                      className={`status-select status-${promotion.status?.toLowerCase?.() || "draft"}`}
                      value={promotion.status || "DRAFT"}
                      onChange={(e) => handleUpdateStatus(promotion, e.target.value as PromotionStatus)}
                    >
                      <option value="DRAFT">DRAFT</option>
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="EXPIRED">EXPIRED</option>
                    </select>
                  </td>
                  <td>
                    <div className="date-range">
                      {formatDate(promotion.startDate)}
                      <br />
                      den
                      <br />
                      {formatDate(promotion.endDate)}
                    </div>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn-icon view" onClick={() => handleViewDetail(promotion)} title="Chi tiet">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                      <button className="btn-icon stats" onClick={() => handleViewStats(promotion)} title="Thong ke">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="12" y1="20" x2="12" y2="10" />
                          <line x1="18" y1="20" x2="18" y2="4" />
                          <line x1="6" y1="20" x2="6" y2="16" />
                        </svg>
                      </button>
                      <button className="btn-icon coupons" onClick={() => handleViewCoupons(promotion)} title="Coupons">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="2" y="6" width="20" height="12" rx="2" />
                          <line x1="12" y1="6" x2="12" y2="18" />
                        </svg>
                      </button>
                      <button className="btn-icon edit" onClick={() => handleEdit(promotion)} title="Chinh sua">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button className="btn-icon delete" onClick={() => handleDelete(promotion)} title="Xoa">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId !== null ? "Chinh Sua Promotion" : "Tao Promotion Moi"}</h2>
              <button className="btn-close" onClick={() => setShowModal(false)}>
                x
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Franchise ID *</label>
                <input
                  type="number"
                  name="franchiseId"
                  value={formData.franchiseId}
                  onChange={handleInputChange}
                  min={1}
                  required
                />
              </div>

              <div className="form-group">
                <label>Ten Promotion *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Mo Ta *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  required
                />
              </div>

              <div className="form-group">
                <label>Loai Giam Gia *</label>
                <input
                  type="text"
                  name="discountType"
                  value={formData.discountType}
                  onChange={handleInputChange}
                  required
                />
                <small className="form-hint">Vi du: percentage, fixed</small>
              </div>

              <div className="form-group">
                <label>Ngay Bat Dau *</label>
                <input
                  type="datetime-local"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Ngay Ket Thuc *</label>
                <input
                  type="datetime-local"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  min={formData.startDate}
                  required
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                  Huy
                </button>
                <button type="submit" className="btn-submit" disabled={submitting}>
                  {submitting ? "Dang luu..." : editingId !== null ? "Cap Nhat" : "Tao Promotion"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDetailModal && selectedPromotion && (
        <div className="modal-overlay" onClick={() => setShowDetailModal(false)}>
          <div className="modal-content detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Chi Tiet Promotion</h2>
              <button className="btn-close" onClick={() => setShowDetailModal(false)}>
                x
              </button>
            </div>
            <div className="detail-content">
              <div className="detail-row"><label>ID:</label><span>{selectedPromotion.id}</span></div>
              <div className="detail-row"><label>Franchise:</label><span>#{selectedPromotion.franchiseId}</span></div>
              <div className="detail-row"><label>Ten:</label><span className="detail-name">{selectedPromotion.name}</span></div>
              <div className="detail-row"><label>Mo ta:</label><span>{selectedPromotion.description}</span></div>
              <div className="detail-row"><label>Loai:</label><span>{selectedPromotion.discountType || "N/A"}</span></div>
              <div className="detail-row"><label>Trang thai:</label><span>{selectedPromotion.status}</span></div>
              <div className="detail-row"><label>Bat dau:</label><span>{formatDate(selectedPromotion.startDate)}</span></div>
              <div className="detail-row"><label>Ket thuc:</label><span>{formatDate(selectedPromotion.endDate)}</span></div>
            </div>
            <div className="form-actions">
              <button className="btn-cancel" onClick={() => setShowDetailModal(false)}>Dong</button>
            </div>
          </div>
        </div>
      )}

      {showStatsModal && selectedPromotion && (
        <div className="modal-overlay" onClick={() => setShowStatsModal(false)}>
          <div className="modal-content stats-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Thong Ke: {selectedPromotion.name}</h2>
              <button className="btn-close" onClick={() => setShowStatsModal(false)}>
                x
              </button>
            </div>
            <div className="stats-content">
              <div className="stats-grid">
                <div className="stat-box">
                  <div className="stat-value">{promotionStats?.totalCoupons ?? 0}</div>
                  <div className="stat-label">Tong Coupons</div>
                </div>
                <div className="stat-box">
                  <div className="stat-value">{promotionStats?.usedCoupons ?? 0}</div>
                  <div className="stat-label">Da Su Dung</div>
                </div>
                <div className="stat-box">
                  <div className="stat-value">{(promotionStats?.totalDiscount ?? 0).toLocaleString?.() ?? 0}</div>
                  <div className="stat-label">Tong Giam Gia</div>
                </div>
                <div className="stat-box">
                  <div className="stat-value">{promotionStats?.totalCustomers ?? 0}</div>
                  <div className="stat-label">Khach Hang</div>
                </div>
              </div>
            </div>
            <div className="form-actions">
              <button className="btn-cancel" onClick={() => setShowStatsModal(false)}>Dong</button>
            </div>
          </div>
        </div>
      )}

      {showCouponsModal && selectedPromotion && (
        <div className="modal-overlay" onClick={() => setShowCouponsModal(false)}>
          <div className="modal-content coupons-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Coupons: {selectedPromotion.name}</h2>
              <button className="btn-close" onClick={() => setShowCouponsModal(false)}>
                x
              </button>
            </div>
            <div className="coupons-content">
              {promotionCoupons.length === 0 ? (
                <div className="empty-state">
                  <p>Chua co coupon nao cho promotion nay</p>
                </div>
              ) : (
                <table className="coupons-table">
                  <thead>
                    <tr>
                      <th>Ma Coupon</th>
                      <th>Loai</th>
                      <th>Gia Tri</th>
                      <th>Da Dung</th>
                      <th>Trang Thai</th>
                    </tr>
                  </thead>
                  <tbody>
                    {promotionCoupons.map((coupon: any) => (
                      <tr key={coupon.id}>
                        <td><span className="code-badge">{coupon.code}</span></td>
                        <td>{coupon.discountType}</td>
                        <td>{coupon.discountValue}</td>
                        <td>{coupon.usedCount || 0}/{coupon.usageLimit}</td>
                        <td>
                          <span className={`status-badge ${coupon.isPublic ? "status-active" : "status-inactive"}`}>
                            {coupon.isPublic ? "Public" : "Private"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <div className="form-actions">
              <button className="btn-cancel" onClick={() => setShowCouponsModal(false)}>Dong</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PromotionManagement;
