import React, { useState, useEffect } from 'react';
import './CouponManagement.css';
import type { PromotionOption, TierOption, CouponResponse } from "../../../types/coupon";
import { DiscountType } from "../../../types/coupon";
import couponService from '../../../services/couponService';

interface CouponRequest {
  promotionId: number | null;
  code: string;
  discountType: DiscountType;
  discountValue: number | '';
  minOrderValue: number | '';
  maxDiscount: number | '';
  usageLimit: number | '';
  userLimit: number | '';
  startAt: string;
  expiredAt: string;
  minTierId: number | null;
  isPublic: boolean;
}

const emptyForm: CouponRequest = {
  promotionId: null,
  code: '',
  discountType: DiscountType.PERCENT,
  discountValue: '',
  minOrderValue: '',
  maxDiscount: '',
  usageLimit: '',
  userLimit: '',
  startAt: '',
  expiredAt: '',
  minTierId: null,
  isPublic: true,
};

const getDiscountTypeLabel = (type: DiscountType): string => {
  switch (type) {
    case DiscountType.PERCENT:
      return 'Phần trăm (%)';
    case DiscountType.FIXED_AMOUNT:
      return 'Cố định (₫)';
    case DiscountType.POINT_DISCOUNT:
      return 'Giảm điểm';
    default:
      return type;
  }
};

const formatDateTime = (dateValue?: string | null) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('vi-VN');
};

const toLocalDateTimeString = (value: string) => {
  // Backend expects LocalDateTime without timezone.
  const trimmed = value.trim();
  if (!trimmed) return '';

  const withoutTimezone = trimmed
    .replace(/Z$/i, '')
    .replace(/[+-]\d{2}:\d{2}$/i, '');

  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(withoutTimezone)) {
    return `${withoutTimezone}:00`;
  }

  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(withoutTimezone)) {
    return withoutTimezone;
  }

  return '';
};

const CouponManagement: React.FC = () => {
  const [coupons, setCoupons] = useState<CouponResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<CouponRequest>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [promotions, setPromotions] = useState<PromotionOption[]>([]);
  const [tiers, setTiers] = useState<TierOption[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const data = await couponService.getCoupons();
        if (!cancelled) {
          setCoupons(Array.isArray(data) ? data : []);
          setError(null);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
          setError(msg || 'Không thể tải danh sách coupon.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const loadDropdownData = async () => {
    try {
      const [promotions, tiers] = await Promise.all([
        couponService.getPromotions(),
        couponService.getTiers(),
      ]);
      setPromotions(promotions);
      setTiers(tiers);
    } catch {
      // keep empty arrays
    }
  };

  const handleOpenModal = async () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError(null);
    setShowModal(true);
    await loadDropdownData();
  };

  const handleOpenEditModal = async (coupon: CouponResponse) => {
    setEditingId(coupon.id);
    setForm({
      promotionId: coupon.promotionId,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minOrderValue: coupon.minOrderValue,
      maxDiscount: coupon.maxDiscount ?? '',
      usageLimit: coupon.usageLimit,
      userLimit: coupon.userLimit,
      startAt: coupon.startAt ? coupon.startAt.slice(0, 16) : '',
      expiredAt: coupon.expiredAt ? coupon.expiredAt.slice(0, 16) : '',
      minTierId: coupon.minTier?.id ?? null,
      isPublic: coupon.isPublic,
    });
    setFormError(null);
    setShowModal(true);
    await loadDropdownData();
  };

  const handleCloseModal = () => setShowModal(false);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setForm(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else if (['discountValue', 'minOrderValue', 'maxDiscount', 'usageLimit', 'userLimit', 'promotionId', 'minTierId'].includes(name)) {
      setForm(prev => ({ ...prev, [name]: value === '' ? (name === 'promotionId' || name === 'minTierId' ? null : '') : Number(value) }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.code.trim()) { setFormError('Vui lòng nhập mã coupon.'); return; }
    if (!form.promotionId || Number(form.promotionId) <= 0) { setFormError('Vui lòng nhập Promotion ID hợp lệ.'); return; }
    if (form.discountValue === '' || Number(form.discountValue) <= 0) { setFormError('Giá trị giảm phải lớn hơn 0.'); return; }
    if (form.discountType === DiscountType.PERCENT && Number(form.discountValue) > 100) {
      setFormError('Giá trị giảm theo phần trăm phải từ 1 đến 100.');
      return;
    }
    if (form.usageLimit === '' || Number(form.usageLimit) <= 0) { setFormError('Giới hạn sử dụng phải lớn hơn 0.'); return; }
    if (!form.expiredAt) { setFormError('Ngày hết hạn không được để trống.'); return; }

    setFormError(null);
    setSubmitting(true);
    try {
      const discountValue = Number(form.discountValue);
      const minOrderValue = form.minOrderValue === '' ? 0 : Number(form.minOrderValue);
      const maxDiscount = form.maxDiscount === '' ? null : Number(form.maxDiscount);
      const usageLimit = Number(form.usageLimit);
      const userLimit = form.userLimit === '' ? 0 : Number(form.userLimit);
      const startAt = form.startAt ? toLocalDateTimeString(form.startAt) : null;
      const expiredAt = toLocalDateTimeString(form.expiredAt);
      if (!expiredAt) {
        setFormError('Ngày hết hạn không đúng định dạng.');
        return;
      }

      if (editingId !== null) {
        const updatePayload = {
          code: form.code.trim().toUpperCase(),
          promotionId: form.promotionId,
          discountType: form.discountType,
          discountValue,
          minOrderValue,
          maxDiscount,
          usageLimit,
          userLimit,
          startAt,
          expiredAt,
          expiryAt: expiredAt,
          expiresAt: expiredAt,
          minTierId: form.minTierId,
          isPublic: form.isPublic,
        };
        const updated = await couponService.updateCoupon(editingId, updatePayload);
        setShowModal(false);
        setCoupons(prev => prev.map(c => c.id === editingId ? updated : c));
      } else {
        const createPayload = {
          ...form,
          discountType: form.discountType,
          discountValue,
          minOrderValue,
          maxDiscount,
          usageLimit,
          userLimit,
          usedCount: 0,
          startAt,
          expiredAt,
          expiryAt: expiredAt,
          expiresAt: expiredAt,
        };
        const created = await couponService.createCoupon(createPayload);
        setShowModal(false);
        setCoupons(prev => {
          const safePrev = Array.isArray(prev) ? prev : [];
          return created ? [...safePrev, created] : safePrev;
        });
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setFormError(msg || (editingId !== null ? 'Cập nhật thất bại. Vui lòng thử lại.' : 'Tạo coupon thất bại. Vui lòng thử lại.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bạn có chắc muốn xóa coupon này?')) return;
    setCoupons(prev => prev.filter(c => c.id !== id));
    try {
      await couponService.deleteCoupon(id);
    } catch {
      // Already removed from UI
    }
  };

  return (
    <div className="coupon-management">
      <div className="page-header">
        <div className="header-content">
          <h1>Quản Lý Coupon</h1>
          <p>Tạo và quản lý mã giảm giá cho khách hàng</p>
        </div>
        <button className="btn-create" onClick={handleOpenModal}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Tạo Coupon Mới
        </button>
      </div>

      <div className="stats-row">
        <div className="stat-box">
          <div className="stat-icon">🎫</div>
          <div className="stat-content">
            <div className="stat-value">{coupons.length}</div>
            <div className="stat-label">Tổng Coupon</div>
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <div className="stat-value">{coupons.filter(c => c.isPublic).length}</div>
            <div className="stat-label">Công Khai</div>
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <div className="stat-value">{coupons.reduce((sum, c) => sum + (c.usedCount ?? 0), 0)}</div>
            <div className="stat-label">Lượt Sử Dụng</div>
          </div>
        </div>
      </div>

      {error && <div className="error-msg" style={{ marginBottom: '1rem' }}>{error}</div>}

      <div className="coupons-table-container">
        <table className="coupons-table">
          <thead>
            <tr>
              <th>Mã Coupon</th>
              <th>Loại / Giá Trị</th>
              <th>Đơn Tối Thiểu</th>
              <th>Giảm Tối Đa</th>
              <th>Sử Dụng</th>
              <th>Ngày Bắt Đầu</th>
              <th>Ngày Hết Hạn</th>
              <th>Công Khai</th>
              <th>Thao Tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr className="loading-row">
                <td colSpan={9}>Đang tải...</td>
              </tr>
            ) : coupons.length === 0 ? (
              <tr className="loading-row">
                <td colSpan={9}>Chưa có coupon nào.</td>
              </tr>
            ) : (
              coupons.map(coupon => (
                <tr key={coupon.id}>
                  <td>
                    <div className="coupon-code-cell">
                      <span className="code-badge">{coupon.code}</span>
                    </div>
                    {coupon.minTier && (
                      <div className="coupon-description">Hạng: {coupon.minTier.name}</div>
                    )}
                  </td>
                  <td>
                    <div className="discount-value">
                      {coupon.discountType === DiscountType.PERCENT
                        ? `${coupon.discountValue}%`
                        : coupon.discountType === DiscountType.POINT_DISCOUNT
                        ? `${coupon.discountValue} điểm`
                        : `${coupon.discountValue?.toLocaleString('vi-VN')}₫`}
                    </div>
                    <div className="coupon-description">{getDiscountTypeLabel(coupon.discountType)}</div>
                  </td>
                  <td>
                    <div>{coupon.minOrderValue?.toLocaleString('vi-VN')}₫</div>
                  </td>
                  <td>
                    <div>{coupon.maxDiscount != null ? `${coupon.maxDiscount?.toLocaleString('vi-VN')}₫` : '—'}</div>
                  </td>
                  <td>
                    <div className="usage-cell">
                      <span className="usage-text">{coupon.usedCount ?? 0}/{coupon.usageLimit}</span>
                      <div className="usage-bar">
                        <div
                          className="usage-progress"
                          style={{ width: `${Math.min(((coupon.usedCount ?? 0) / coupon.usageLimit) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td>
                    <div>{formatDateTime(coupon.startAt)}</div>
                  </td>
                  <td>
                    <div>{formatDateTime(coupon.expiredAt)}</div>
                  </td>
                  <td>
                    <span className={`status-badge ${coupon.isPublic ? 'status-active' : 'status-inactive'}`}>
                      {coupon.isPublic ? 'Công khai' : 'Riêng tư'}
                    </span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button
                        className="btn-icon edit"
                        onClick={() => handleOpenEditModal(coupon)}
                        title="Chỉnh sửa"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </button>
                      <button
                        className="btn-icon delete"
                        onClick={() => handleDelete(coupon.id)}
                        title="Xóa"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"/>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId !== null ? 'Chỉnh Sửa Coupon' : 'Tạo Coupon Mới'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {formError && <div className="error-msg">{formError}</div>}

                <div className="form-row">
                  <div className="form-group full-width">
                    <label>Mã Coupon *</label>
                    <input
                      name="code"
                      value={form.code}
                      onChange={handleFormChange}
                      placeholder="VD: SUMMER2025"
                      style={{ textTransform: 'uppercase', background: editingId !== null ? '#f3f4f6' : undefined }}
                      readOnly={editingId !== null}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Loại Giảm Giá *</label>
                    <select name="discountType" value={form.discountType} onChange={handleFormChange}>
                      <option value={DiscountType.PERCENT}>Phần trăm (%)</option>
                      <option value={DiscountType.FIXED_AMOUNT}>Cố định (₫)</option>
                      <option value={DiscountType.POINT_DISCOUNT}>Giảm điểm</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Giá Trị Giảm * ({form.discountType === DiscountType.PERCENT ? '%' : form.discountType === DiscountType.POINT_DISCOUNT ? 'điểm' : '₫'})</label>
                    <input
                      type="number"
                      name="discountValue"
                      value={form.discountValue}
                      onChange={handleFormChange}
                      placeholder={form.discountType === DiscountType.PERCENT ? 'VD: 20' : form.discountType === DiscountType.POINT_DISCOUNT ? 'VD: 100' : 'VD: 50000'}
                      min={0}
                      max={form.discountType === DiscountType.PERCENT ? 100 : undefined}
                      step={form.discountType === DiscountType.PERCENT ? '0.01' : '1'}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Đơn Tối Thiểu (₫)</label>
                    <input
                      type="number"
                      name="minOrderValue"
                      value={form.minOrderValue}
                      onChange={handleFormChange}
                      placeholder="VD: 200000"
                      min={0}
                    />
                  </div>
                  <div className="form-group">
                    <label>Giảm Tối Đa (₫)</label>
                    <input
                      type="number"
                      name="maxDiscount"
                      value={form.maxDiscount}
                      onChange={handleFormChange}
                      placeholder="VD: 100000"
                      min={0}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Giới Hạn Sử Dụng *</label>
                    <input
                      type="number"
                      name="usageLimit"
                      value={form.usageLimit}
                      onChange={handleFormChange}
                      placeholder="VD: 500"
                      min={1}
                    />
                  </div>
                  <div className="form-group">
                    <label>Giới Hạn / Người</label>
                    <input
                      type="number"
                      name="userLimit"
                      value={form.userLimit}
                      onChange={handleFormChange}
                      placeholder="VD: 1"
                      min={0}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Ngày Bắt Đầu</label>
                    <input
                      type="datetime-local"
                      name="startAt"
                      value={form.startAt}
                      onChange={handleFormChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Ngày Hết Hạn *</label>
                    <input
                      type="datetime-local"
                      name="expiredAt"
                      value={form.expiredAt}
                      onChange={handleFormChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group full-width">
                    <label>Promotion *</label>
                    <select
                      name="promotionId"
                      value={form.promotionId ?? ''}
                      onChange={handleFormChange}
                      required
                    >
                      <option value="">-- Chọn promotion --</option>
                      {promotions.map(p => (
                        <option key={p.id} value={p.id}>
                          [{p.id}] {p.name} (Franchise {p.franchiseId})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group full-width">
                    <label>Hạng Tối Thiểu</label>
                    <select
                      name="minTierId"
                      value={form.minTierId ?? ''}
                      onChange={handleFormChange}
                    >
                      <option value="">-- Không yêu cầu --</option>
                      {tiers.map(t => (
                        <option key={t.id} value={t.id}>
                          [{t.id}] {t.name} (Franchise {t.franchiseId})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group checkbox-row">
                  <input
                    type="checkbox"
                    id="isPublic"
                    name="isPublic"
                    checked={form.isPublic}
                    onChange={handleFormChange}
                  />
                  <label htmlFor="isPublic" style={{ textTransform: 'none', letterSpacing: 'normal', fontSize: '0.9rem' }}>
                    Công khai (khách hàng có thể tự nhập mã)
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-cancel" onClick={handleCloseModal}>Hủy</button>
                <button type="submit" className="btn-submit" disabled={submitting}>
                  {submitting ? (editingId !== null ? 'Đang lưu...' : 'Đang tạo...') : (editingId !== null ? 'Lưu thay đổi' : 'Tạo Coupon')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CouponManagement;
