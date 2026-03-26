import React, { useState, useEffect } from 'react';
import promotionService from '../../../services/PromotionService';
import type { Promotion, CreatePromotionRequest } from '../../../types/Promotion';
import { DiscountType } from '../../../types/coupon';
import './PromotionManagement.css';

interface PromotionFormData {
  franchiseId: string;
  name: string;
  description: string;
  discountType: string; // Use string for form handling, convert to enum when submitting
  startDate: string;
  endDate: string;
}

const FRANCHISE_OPTIONS = [
  { id: '3fa85f64-5717-4562-b3fc-2c963f66afa6', label: 'Capital Coffee Saigon' },
  { id: 'd061c003-4593-4a3b-b9f5-eec2b6323cf9', label: 'Capital Coffee Hanoi' },
];

const getFranchiseLabel = (franchiseId: string) => {
  const match = FRANCHISE_OPTIONS.find((item) => item.id === franchiseId);
  return match?.label || `Franchise #${franchiseId}`;
};

const getDiscountTypeLabel = (type?: DiscountType): string => {
  if (!type) return 'N/A';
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

const convertStringToDiscountType = (value: string): DiscountType => {
  switch (value) {
    case DiscountType.PERCENT:
      return DiscountType.PERCENT;
    case DiscountType.FIXED_AMOUNT:
      return DiscountType.FIXED_AMOUNT;
    case DiscountType.POINT_DISCOUNT:
      return DiscountType.POINT_DISCOUNT;
    default:
      return DiscountType.PERCENT; // default fallback
  }
};

function unwrapList<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];

  if (payload && typeof payload === 'object') {
    const obj = payload as { data?: unknown; payload?: unknown };
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (Array.isArray(obj.payload)) return obj.payload as T[];
  }

  return [];
}

function unwrapObject<T>(payload: unknown): T | null {
  if (payload && typeof payload === 'object') {
    const obj = payload as { data?: unknown; payload?: unknown };
    if (obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data)) {
      return obj.data as T;
    }
    if (obj.payload && typeof obj.payload === 'object' && !Array.isArray(obj.payload)) {
      return obj.payload as T;
    }
    return payload as T;
  }

  return null;
}

const PromotionManagement: React.FC = () => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showCouponsModal, setShowCouponsModal] = useState(false);
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<PromotionFormData>({
    franchiseId: '',
    name: '',
    description: '',
    discountType: '',
    startDate: '',
    endDate: '',
  });
  const [submitting, setSubmitting] = useState(false);
  
  // Filter states
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterFranchise, setFilterFranchise] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Dashboard data
  const [dashboard, setDashboard] = useState<any>(null);
  const [promotionStats, setPromotionStats] = useState<any>(null);
  const [promotionCoupons, setPromotionCoupons] = useState<any[]>([]);
  const [openActionMenuId, setOpenActionMenuId] = useState<number | null>(null);

  useEffect(() => {
    fetchPromotions();
    fetchDashboard();
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.actions-menu-wrap')) {
        setOpenActionMenuId(null);
      }
    };

    document.addEventListener('click', handleOutsideClick);
    return () => {
      document.removeEventListener('click', handleOutsideClick);
    };
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await promotionService.getPromotionDashboard();
      setDashboard(unwrapObject(response));
    } catch (err) {
      console.error('Error fetching dashboard:', err);
    }
  };

  const fetchPromotions = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await promotionService.getAllPromotions();
      
      console.log('API Response:', response);
      const data = unwrapList<Promotion>(response);
      
      console.log('Promotions data:', data);
      setPromotions(data);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message || 'Không thể tải danh sách promotion';
      setError(errorMsg);
      console.error('Error fetching promotions:', err);
      console.error('Error response:', err.response);
      setPromotions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingId(null);
    setFormData({
      franchiseId: '',
      name: '',
      description: '',
      discountType: '',
      startDate: '',
      endDate: '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation chi tiết
    const errors: string[] = [];
    
    // 1. Validate Franchise ID
    if (!formData.franchiseId || formData.franchiseId.trim().length === 0) {
      errors.push('Franchise ID không được để trống');
    }
    
    // 2. Validate Name
    if (!formData.name || formData.name.trim().length === 0) {
      errors.push('Tên promotion không được để trống');
    } else if (formData.name.trim().length < 3) {
      errors.push('Tên promotion phải có ít nhất 3 ký tự');
    } else if (formData.name.trim().length > 200) {
      errors.push('Tên promotion không được vượt quá 200 ký tự');
    }
    
    // 3. Validate Description
    if (!formData.description || formData.description.trim().length === 0) {
      errors.push('Mô tả không được để trống');
    } else if (formData.description.trim().length < 10) {
      errors.push('Mô tả phải có ít nhất 10 ký tự');
    }
    
    // 4. Validate Discount Type
    const validDiscountTypes = Object.values(DiscountType);
    if (!formData.discountType) {
      errors.push('Vui lòng chọn loại giảm giá');
    } else if (!validDiscountTypes.includes(formData.discountType as DiscountType)) {
      errors.push('Loại giảm giá không hợp lệ');
    }
    
    // 5. Validate Dates
    if (!formData.startDate) {
      errors.push('Ngày bắt đầu không được để trống');
    }
    
    if (!formData.endDate) {
      errors.push('Ngày kết thúc không được để trống');
    }
    
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      // Check if dates are valid
      if (isNaN(start.getTime())) {
        errors.push('Ngày bắt đầu không hợp lệ');
      }
      
      if (isNaN(end.getTime())) {
        errors.push('Ngày kết thúc không hợp lệ');
      }
      
      // Check if start date is before end date
      if (start >= end) {
        errors.push('Ngày bắt đầu phải trước ngày kết thúc');
      }
      
      // Check if dates are not too far in the past
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      
      if (start < oneYearAgo) {
        errors.push('Ngày bắt đầu không được quá 1 năm trước');
      }
      
      // Check if promotion duration is reasonable (not more than 2 years)
      const twoYearsInMs = 2 * 365 * 24 * 60 * 60 * 1000;
      if (end.getTime() - start.getTime() > twoYearsInMs) {
        errors.push('Thời gian promotion không được vượt quá 2 năm');
      }
    }
    
    // Show all errors if any
    if (errors.length > 0) {
      const errorMessage = 'Vui lòng kiểm tra lại:\n\n' + errors.map((err, idx) => `${idx + 1}. ${err}`).join('\n');
      alert(errorMessage);
      setError(errors[0]); // Show first error in UI
      return;
    }
    
    try {
      setSubmitting(true);
      setError(null);
      
      // Format dates to ISO string
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      
      const payload: CreatePromotionRequest = {
        franchiseId: formData.franchiseId,
        name: formData.name.trim(),
        description: formData.description.trim(),
        discountType: convertStringToDiscountType(formData.discountType.trim()),
        startDate: start.toISOString(),
        endDate: end.toISOString(),
      };
      
      console.log('Sending payload:', JSON.stringify(payload, null, 2));
      
      let response;
      if (editingId !== null) {
        // Update existing promotion
        response = await promotionService.updatePromotion(editingId, payload);
        alert('✅ Cập nhật promotion thành công!');
      } else {
        // Create new promotion
        response = await promotionService.createPromotion(payload);
        alert('✅ Tạo promotion thành công!');
      }
      
      console.log('Response:', response);
      
      // Success
      setShowModal(false);
      setEditingId(null);
      
      // Reset form
      setFormData({
        franchiseId: '',
        name: '',
        description: '',
        discountType: '',
        startDate: '',
        endDate: '',
      });
      
      alert('✅ Tạo promotion thành công!');
      
      // Refresh list
      fetchPromotions();
    } catch (err: any) {
      console.error('Error creating promotion:', err);
      console.error('Error response:', err.response?.data);
      
      // Parse backend error message
      let errorMessage = 'Không thể tạo promotion';
      
      if (err.response?.data) {
        const data = err.response.data;
        
        // Handle different error response formats
        if (typeof data === 'string') {
          errorMessage = data;
        } else if (data.message) {
          errorMessage = data.message;
        } else if (data.error) {
          errorMessage = data.error;
        } else if (data.errors && Array.isArray(data.errors)) {
          errorMessage = data.errors.join(', ');
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      alert('❌ Lỗi: ' + errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    const newFormData = {
      ...formData,
      [name]: value
    };
    
    setFormData(newFormData);
    
    // Real-time validation for dates
    if (name === 'startDate' || name === 'endDate') {
      const startDate = name === 'startDate' ? value : newFormData.startDate;
      const endDate = name === 'endDate' ? value : newFormData.endDate;
      
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        if (start >= end) {
          setError('⚠️ Ngày kết thúc phải sau ngày bắt đầu');
        } else {
          setError(null);
        }
      }
    }
  };

  const handleViewDetail = async (promotion: Promotion) => {
    try {
      const response = await promotionService.getPromotionById(promotion.id);
      setSelectedPromotion(unwrapObject<Promotion>(response));
      setShowDetailModal(true);
    } catch (err: any) {
      alert('Không thể tải chi tiết promotion');
      console.error('Error fetching promotion detail:', err);
    }
  };

  const handleEdit = (promotion: Promotion) => {
    setFormData({
      franchiseId: promotion.franchiseId,
      name: promotion.name,
      description: promotion.description,
      discountType: promotion.discountType || '',
      startDate: promotion.startDate.slice(0, 16), // Format for datetime-local
      endDate: promotion.endDate.slice(0, 16),
    });
    setEditingId(promotion.id);
    setShowModal(true);
  };

  const handleDelete = async (promotion: Promotion) => {
    if (!confirm(`Bạn có chắc muốn xóa promotion "${promotion.name}"?`)) {
      return;
    }

    try {
      await promotionService.deletePromotion(promotion.id);
      alert('✅ Xóa promotion thành công!');
      fetchPromotions();
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Không thể xóa promotion';
      alert('❌ Lỗi: ' + errorMessage);
    }
  };

  const handleUpdateStatus = async (promotion: Promotion, newStatus: string) => {
    if (!confirm(`Bạn có chắc muốn chuyển status sang "${newStatus}"?`)) {
      return;
    }

    try {
      await promotionService.updatePromotionStatus(promotion.id, newStatus as any);
      alert('✅ Cập nhật status thành công!');
      fetchPromotions();
      fetchDashboard(); // Refresh dashboard
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Không thể cập nhật status';
      alert('❌ Lỗi: ' + errorMessage);
    }
  };

  const handleFilterStatus = async (status: string) => {
    setFilterStatus(status);
    
    if (status === 'ALL') {
      fetchPromotions();
      return;
    }
    
    try {
      setLoading(true);
      const response = await promotionService.getPromotionsByStatus(status as any);
      const data = unwrapList<Promotion>(response);
      setPromotions(data);
    } catch (err) {
      console.error('Error filtering by status:', err);
      setPromotions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterFranchise = async (franchiseId: string) => {
    setFilterFranchise(franchiseId);
    
    if (franchiseId === 'ALL') {
      fetchPromotions();
      return;
    }
    
    try {
      setLoading(true);
      const response = await promotionService.getPromotionsByFranchise(franchiseId);
      const data = unwrapList<Promotion>(response);
      setPromotions(data);
    } catch (err) {
      console.error('Error filtering by franchise:', err);
      setPromotions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewStats = async (promotion: Promotion) => {
    try {
      const response = await promotionService.getPromotionStats(promotion.id);
      setPromotionStats(unwrapObject(response));
      setSelectedPromotion(promotion);
      setShowStatsModal(true);
    } catch (err) {
      console.error('Error fetching stats:', err);
      alert('Không thể tải thống kê');
    }
  };

  const handleViewCoupons = async (promotion: Promotion) => {
    try {
      const response = await promotionService.getPromotionCoupons(promotion.id);
      setPromotionCoupons(unwrapList(response));
      setSelectedPromotion(promotion);
      setShowCouponsModal(true);
    } catch (err) {
      console.error('Error fetching coupons:', err);
      alert('Không thể tải danh sách coupons');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('vi-VN');
  };

  const filteredPromotions = promotions.filter((promotion) => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return true;
    return (
      promotion.name?.toLowerCase().includes(keyword) ||
      promotion.description?.toLowerCase().includes(keyword) ||
      String(promotion.franchiseId).includes(keyword) ||
      getFranchiseLabel(promotion.franchiseId).toLowerCase().includes(keyword)
    );
  });

  if (loading) {
    return (
      <div className="promotion-management">
        <div className="loading">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="promotion-management">
      <div className="page-header dashboard-header">
        <div className="header-content">
          <h1>Quản Lý Promotion</h1>
          <p>Tạo và quản lý chương trình khuyến mãi</p>
        </div>
        <button className="btn-create" onClick={handleCreate}>
          <span className="material-symbols-outlined">add</span>
          Tạo Promotion Mới
        </button>
      </div>

      {/* Dashboard Stats */}
      {dashboard && (
        <div className="dashboard-stats stats-overview">
          <div className="stat-card">
            <div className="stat-icon-box icon-slate">
              <span className="material-symbols-outlined">bar_chart</span>
            </div>
            <div className="stat-content">
              <div className="stat-value">{dashboard.totalPromotions || 0}</div>
              <div className="stat-label">Tổng Promotions</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-box icon-green">
              <span className="material-symbols-outlined">check_circle</span>
            </div>
            <div className="stat-content">
              <div className="stat-value">{dashboard.activePromotions || 0}</div>
              <div className="stat-label">Đang Active</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-box icon-orange">
              <span className="material-symbols-outlined">edit_note</span>
            </div>
            <div className="stat-content">
              <div className="stat-value">{dashboard.draftPromotions || 0}</div>
              <div className="stat-label">Draft</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-box icon-red">
              <span className="material-symbols-outlined">schedule</span>
            </div>
            <div className="stat-content">
              <div className="stat-value">{dashboard.expiringSoon || 0}</div>
              <div className="stat-label">Sắp Hết Hạn</div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="filters-bar modern-toolbar">
        <div className="toolbar-left">
          <div className="search-bar">
            <span className="material-symbols-outlined">search</span>
            <input
              type="text"
              placeholder="Tìm kiếm tên chương trình, mô tả..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-controls">
            <div className="filter-select-wrap">
              <span className="material-symbols-outlined">filter_list</span>
              <label>Trạng thái:</label>
              <select value={filterStatus} onChange={(e) => handleFilterStatus(e.target.value)}>
                <option value="ALL">Tất cả</option>
                <option value="DRAFT">Draft</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="EXPIRED">Expired</option>
              </select>
            </div>

            <div className="filter-select-wrap">
              <span className="material-symbols-outlined">storefront</span>
              <label>Franchise:</label>
              <select value={filterFranchise} onChange={(e) => handleFilterFranchise(e.target.value)}>
                <option value="ALL">Tất cả</option>
                {FRANCHISE_OPTIONS.map((franchise) => (
                  <option key={franchise.id} value={franchise.id}>{franchise.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="toolbar-actions">
          <button type="button" className="toolbar-btn" onClick={fetchPromotions} title="Làm mới dữ liệu">
            <span className="material-symbols-outlined">refresh</span>
          </button>
          <button type="button" className="toolbar-btn" onClick={() => window.print()} title="In / Xuất trang">
            <span className="material-symbols-outlined">download</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {filteredPromotions.length === 0 ? (
        <div className="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42z"/>
          </svg>
          <p>Chưa có promotion nào</p>
        </div>
      ) : (
        <div className="promotions-table-container">
          <table className="promotions-table">
            <thead>
              <tr>
                <th>Franchise</th>
                <th>Tên Promotion</th>
                <th>Mô Tả</th>
                <th>Loại</th>
                <th>Trạng Thái</th>
                <th>Thời Hạn</th>
                <th>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(filteredPromotions) && filteredPromotions.length > 0 && filteredPromotions.map((promotion, index) => (
                <tr key={promotion.id || index}>
                  <td>
                    <span className="franchise-id">{getFranchiseLabel(promotion.franchiseId)}</span>
                  </td>
                  <td>
                    <div className="promotion-name">{promotion.name}</div>
                  </td>
                  <td>
                    <div className="promotion-description">{promotion.description}</div>
                  </td>
                  <td>
                    <span className="discount-badge discount-type">{getDiscountTypeLabel(promotion.discountType)}</span>
                  </td>
                  <td>
                    <select
                      className={`status-select status-${promotion.status?.toLowerCase()}`}
                      value={promotion.status || 'DRAFT'}
                      onChange={(e) => handleUpdateStatus(promotion, e.target.value)}
                    >
                      <option value="DRAFT">DRAFT</option>
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="EXPIRED">EXPIRED</option>
                    </select>
                  </td>
                  <td>
                    <div className="date-range">
                      {formatDate(promotion.startDate)}<br/>
                      đến<br/>
                      {formatDate(promotion.endDate)}
                    </div>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <div className="actions-menu-wrap">
                        <button
                          className="btn-icon more"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenActionMenuId((prev) => (prev === promotion.id ? null : promotion.id));
                          }}
                          title="Thao tác"
                          aria-label="Mở menu thao tác"
                          aria-expanded={openActionMenuId === promotion.id}
                        >
                          <span className="material-symbols-outlined">more_horiz</span>
                        </button>

                        {openActionMenuId === promotion.id && (
                          <div className="actions-dropdown" role="menu">
                            <button
                              className="action-item"
                              onClick={() => {
                                setOpenActionMenuId(null);
                                handleViewDetail(promotion);
                              }}
                            >
                              <span className="material-symbols-outlined">visibility</span>
                              Xem chi tiết
                            </button>
                            <button
                              className="action-item"
                              onClick={() => {
                                setOpenActionMenuId(null);
                                handleViewStats(promotion);
                              }}
                            >
                              <span className="material-symbols-outlined">analytics</span>
                              Thống kê
                            </button>
                            <button
                              className="action-item"
                              onClick={() => {
                                setOpenActionMenuId(null);
                                handleViewCoupons(promotion);
                              }}
                            >
                              <span className="material-symbols-outlined">inventory_2</span>
                              Xem coupons
                            </button>
                            <button
                              className="action-item"
                              onClick={() => {
                                setOpenActionMenuId(null);
                                handleEdit(promotion);
                              }}
                            >
                              <span className="material-symbols-outlined">edit</span>
                              Chỉnh sửa
                            </button>
                            <button
                              className="action-item danger"
                              onClick={() => {
                                setOpenActionMenuId(null);
                                handleDelete(promotion);
                              }}
                            >
                              <span className="material-symbols-outlined">delete</span>
                              Xóa
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content promotion-modal-content modern-promo-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header modern-modal-header">
              <div className="modal-header-main">
                <div className="modal-header-icon">
                  <span className="material-symbols-outlined">{editingId !== null ? 'edit' : 'add'}</span>
                </div>
                <div>
                  <h2>{editingId !== null ? 'Chỉnh Sửa Promotion' : 'Tạo Promotion Mới'}</h2>
                  <p>{editingId !== null ? 'Cập nhật thông tin chương trình khuyến mãi' : 'Nhập thông tin để tạo chương trình mới'}</p>
                </div>
              </div>
              <button className="btn-close" onClick={() => setShowModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modern-modal-form">
              <div className="modern-modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Franchise *</label>
                    <select
                      name="franchiseId"
                      value={formData.franchiseId}
                      onChange={(e) => setFormData((prev) => ({ ...prev, franchiseId: e.target.value }))}
                      required
                    >
                      <option value="">Chọn franchise</option>
                      {FRANCHISE_OPTIONS.map((franchise) => (
                        <option key={franchise.id} value={franchise.id}>{franchise.label}</option>
                      ))}
                    </select>
                    <small className="form-hint">Chọn cửa hàng áp dụng cho promotion</small>
                  </div>

                  <div className="form-group">
                    <label>Loại Giảm Giá *</label>
                    <select
                      name="discountType"
                      value={formData.discountType}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">-- Chọn loại giảm giá --</option>
                      <option value={DiscountType.PERCENT}>Phần trăm (%)</option>
                      <option value={DiscountType.FIXED_AMOUNT}>Cố định (₫)</option>
                      <option value={DiscountType.POINT_DISCOUNT}>Giảm điểm</option>
                    </select>
                    <small className="form-hint">Loại khuyến mãi áp dụng</small>
                  </div>

                  <div className="form-group full-width">
                    <label>Tên Promotion *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      minLength={3}
                      maxLength={200}
                      placeholder="VD: Summer Sale 2026"
                    />
                    <small className="form-hint">Từ 3-200 ký tự</small>
                  </div>

                  <div className="form-group full-width">
                    <label>Mô Tả *</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      required
                      minLength={10}
                      placeholder="Nhập mô tả chi tiết về chương trình khuyến mãi"
                      rows={4}
                    />
                    <small className="form-hint">Tối thiểu 10 ký tự</small>
                  </div>

                  <div className="form-group">
                    <label>Ngày Bắt Đầu *</label>
                    <input
                      type="datetime-local"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleInputChange}
                      required
                    />
                    <small className="form-hint">Thời gian bắt đầu promotion</small>
                  </div>

                  <div className="form-group">
                    <label>Ngày Kết Thúc *</label>
                    <input
                      type="datetime-local"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleInputChange}
                      required
                      min={formData.startDate}
                    />
                    <small className="form-hint">Phải sau ngày bắt đầu, tối đa 2 năm</small>
                    {formData.startDate && formData.endDate && new Date(formData.startDate) >= new Date(formData.endDate) && (
                      <small className="form-error">❌ Ngày kết thúc phải sau ngày bắt đầu!</small>
                    )}
                  </div>
                </div>
              </div>

              <div className="form-actions modern-modal-footer">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn-submit" disabled={submitting}>
                  {submitting 
                    ? (editingId !== null ? 'Đang cập nhật...' : 'Đang tạo...') 
                    : (editingId !== null ? 'Cập Nhật' : 'Tạo Promotion')
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedPromotion && (
        <div className="modal-overlay" onClick={() => setShowDetailModal(false)}>
          <div className="modal-content promotion-modal-content detail-modal promotion-detail-modal modern-promo-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header modern-modal-header">
              <div className="modal-header-main">
                <div className="modal-header-icon">
                  <span className="material-symbols-outlined">info</span>
                </div>
                <div>
                  <h2>Chi Tiết Promotion</h2>
                  <p>Xem thông tin chi tiết chương trình</p>
                </div>
              </div>
              <button className="btn-close" onClick={() => setShowDetailModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="detail-content modern-detail-content">
              <div className="detail-section-head">
                <span>Thông tin cơ bản</span>
                <span className={`status-pill status-${selectedPromotion.status?.toLowerCase()}`}>
                  {selectedPromotion.status}
                </span>
              </div>

              <div className="detail-grid">
                <div className="detail-block">
                  <label>Tên Promotion</label>
                  <p className="detail-name">{selectedPromotion.name}</p>
                </div>
                <div className="detail-block">
                  <label>Franchise</label>
                  <p className="detail-franchise">{getFranchiseLabel(selectedPromotion.franchiseId)}</p>
                </div>
                <div className="detail-block full-width">
                  <label>Mô tả chi tiết</label>
                  <p>{selectedPromotion.description}</p>
                </div>
              </div>

              <div className="detail-section-head second">
                <span>Thông số kỹ thuật</span>
              </div>

              <div className="detail-grid">
                <div className="detail-block">
                  <label>Loại Promotion</label>
                  <p>
                    <span className="discount-badge">{getDiscountTypeLabel(selectedPromotion.discountType)}</span>
                  </p>
                </div>
                <div className="detail-block">
                  <label>Thời hạn áp dụng</label>
                  <p className="detail-inline-date">
                    <span className="material-symbols-outlined">calendar_today</span>
                    {formatDate(selectedPromotion.startDate)} <span className="arrow">→</span> {formatDate(selectedPromotion.endDate)}
                  </p>
                </div>
                <div className="detail-block">
                  <label>Mã định danh</label>
                  <p>
                    <code className="detail-code">PROMO-{selectedPromotion.id}</code>
                  </p>
                </div>
                <div className="detail-block">
                  <label>Ngày tạo</label>
                  <p>{selectedPromotion.createdAt ? formatDateTime(selectedPromotion.createdAt) : '—'}</p>
                </div>
                <div className="detail-block full-width">
                  <label>Cập nhật lần cuối</label>
                  <p>{selectedPromotion.updatedAt ? formatDateTime(selectedPromotion.updatedAt) : '—'}</p>
                </div>
              </div>
            </div>

            <div className="form-actions modern-modal-footer">
              <button className="btn-cancel" onClick={() => setShowDetailModal(false)}>
                Đóng
              </button>
              <button
                className="btn-submit"
                onClick={() => {
                  setShowDetailModal(false);
                  handleEdit(selectedPromotion);
                }}
              >
                <span className="material-symbols-outlined">edit</span>
                Chỉnh sửa
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Stats Modal */}
      {showStatsModal && selectedPromotion && promotionStats && (
        <div className="modal-overlay" onClick={() => setShowStatsModal(false)}>
          <div className="modal-content promotion-modal-content stats-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Thống Kê: {selectedPromotion.name}</h2>
              <button className="btn-close" onClick={() => setShowStatsModal(false)}>×</button>
            </div>
            <div className="stats-content">
              <div className="stats-grid">
                <div className="stat-box">
                  <div className="stat-icon">🎫</div>
                  <div className="stat-value">{promotionStats.totalCoupons || 0}</div>
                  <div className="stat-label">Tổng Coupons</div>
                </div>
                <div className="stat-box">
                  <div className="stat-icon">✅</div>
                  <div className="stat-value">{promotionStats.usedCoupons || 0}</div>
                  <div className="stat-label">Đã Sử Dụng</div>
                </div>
                <div className="stat-box">
                  <div className="stat-icon">💰</div>
                  <div className="stat-value">{(promotionStats.totalDiscount || 0).toLocaleString()}₫</div>
                  <div className="stat-label">Tổng Giảm Giá</div>
                </div>
                <div className="stat-box">
                  <div className="stat-icon">👥</div>
                  <div className="stat-value">{promotionStats.totalCustomers || 0}</div>
                  <div className="stat-label">Khách Hàng</div>
                </div>
              </div>
            </div>
            <div className="form-actions">
              <button className="btn-cancel" onClick={() => setShowStatsModal(false)}>Đóng</button>
            </div>
          </div>
        </div>
      )}

      {/* Coupons Modal */}
      {showCouponsModal && selectedPromotion && (
        <div className="modal-overlay" onClick={() => setShowCouponsModal(false)}>
          <div className="modal-content promotion-modal-content coupons-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Coupons: {selectedPromotion.name}</h2>
              <button className="btn-close" onClick={() => setShowCouponsModal(false)}>×</button>
            </div>
            <div className="coupons-content">
              {promotionCoupons.length === 0 ? (
                <div className="empty-state">
                  <p>Chưa có coupon nào cho promotion này</p>
                </div>
              ) : (
                <table className="coupons-table">
                  <thead>
                    <tr>
                      <th>Mã Coupon</th>
                      <th>Loại</th>
                      <th>Giá Trị</th>
                      <th>Đã Dùng</th>
                      <th>Trạng Thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {promotionCoupons.map((coupon: any) => (
                      <tr key={coupon.id}>
                        <td><span className="code-badge">{coupon.code}</span></td>
                        <td>{getDiscountTypeLabel(coupon.discountType)}</td>
                        <td>{coupon.discountValue}</td>
                        <td>{coupon.usedCount || 0}/{coupon.usageLimit}</td>
                        <td>
                          <span className={`status-badge ${coupon.isPublic ? 'status-active' : 'status-inactive'}`}>
                            {coupon.isPublic ? 'Public' : 'Private'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <div className="form-actions">
              <button className="btn-cancel" onClick={() => setShowCouponsModal(false)}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PromotionManagement;
