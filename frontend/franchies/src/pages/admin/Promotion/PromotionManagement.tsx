import React, { useState, useEffect } from 'react';
import promotionService from '../../../services/PromotionService';
import type { Promotion, CreatePromotionRequest } from '../../../services/PromotionService';
import './PromotionManagement.css';

interface PromotionFormData {
  franchiseId: number;
  name: string;
  description: string;
  discountType: string;
  startDate: string;
  endDate: string;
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
    franchiseId: 0,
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
  
  // Dashboard data
  const [dashboard, setDashboard] = useState<any>(null);
  const [promotionStats, setPromotionStats] = useState<any>(null);
  const [promotionCoupons, setPromotionCoupons] = useState<any[]>([]);

  useEffect(() => {
    fetchPromotions();
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await promotionService.getPromotionDashboard();
      setDashboard(response.data);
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
      
      // Backend trả về trực tiếp array trong response.data
      // Hoặc có thể wrap trong ApiResponse { data: [...] }
      let data: Promotion[] = [];
      
      if (Array.isArray(response.data)) {
        data = response.data;
      } else if (response.data && Array.isArray((response.data as any).data)) {
        data = (response.data as any).data;
      }
      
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
      franchiseId: 0,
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
    if (!formData.franchiseId || formData.franchiseId <= 0) {
      errors.push('Franchise ID phải lớn hơn 0');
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
    if (!formData.discountType || formData.discountType.trim().length === 0) {
      errors.push('Loại giảm giá không được để trống');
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
      const now = new Date();
      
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
        discountType: formData.discountType.trim(),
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
      
      console.log('Response:', response.data);
      
      // Success
      setShowModal(false);
      setEditingId(null);
      
      // Reset form
      setFormData({
        franchiseId: 0,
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    const newFormData = {
      ...formData,
      [name]: name === 'franchiseId' ? parseInt(value) || 0 : value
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
      setSelectedPromotion(response.data);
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
      let data: Promotion[] = [];
      if (Array.isArray(response.data)) {
        data = response.data;
      } else if (response.data && Array.isArray((response.data as any).data)) {
        data = (response.data as any).data;
      }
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
      const response = await promotionService.getPromotionsByFranchise(parseInt(franchiseId));
      let data: Promotion[] = [];
      if (Array.isArray(response.data)) {
        data = response.data;
      } else if (response.data && Array.isArray((response.data as any).data)) {
        data = (response.data as any).data;
      }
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
      setPromotionStats(response.data);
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
      setPromotionCoupons(Array.isArray(response.data) ? response.data : []);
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

  if (loading) {
    return (
      <div className="promotion-management">
        <div className="loading">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="promotion-management">
      <div className="page-header">
        <div className="header-content">
          <h1>Quản Lý Promotion</h1>
          <p>Tạo và quản lý chương trình khuyến mãi</p>
        </div>
        <button className="btn-create" onClick={handleCreate}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Tạo Promotion Mới
        </button>
      </div>

      {/* Dashboard Stats */}
      {dashboard && (
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <div className="stat-value">{dashboard.totalPromotions || 0}</div>
              <div className="stat-label">Tổng Promotions</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <div className="stat-value">{dashboard.activePromotions || 0}</div>
              <div className="stat-label">Đang Active</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📝</div>
            <div className="stat-content">
              <div className="stat-value">{dashboard.draftPromotions || 0}</div>
              <div className="stat-label">Draft</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏰</div>
            <div className="stat-content">
              <div className="stat-value">{dashboard.expiringSoon || 0}</div>
              <div className="stat-label">Sắp Hết Hạn</div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="filters-bar">
        <div className="filter-group">
          <label>Trạng thái:</label>
          <select value={filterStatus} onChange={(e) => handleFilterStatus(e.target.value)}>
            <option value="ALL">Tất cả</option>
            <option value="DRAFT">Draft</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="EXPIRED">Expired</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Franchise:</label>
          <select value={filterFranchise} onChange={(e) => handleFilterFranchise(e.target.value)}>
            <option value="ALL">Tất cả</option>
            <option value="1">Franchise #1</option>
            <option value="2">Franchise #2</option>
            <option value="3">Franchise #3</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {promotions.length === 0 ? (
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
                <th>Franchise ID</th>
                <th>Tên Promotion</th>
                <th>Mô Tả</th>
                <th>Loại</th>
                <th>Trạng Thái</th>
                <th>Thời Hạn</th>
                <th>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(promotions) && promotions.length > 0 && promotions.map((promotion, index) => (
                <tr key={promotion.id || index}>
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
                    <span className="discount-badge">{promotion.discountType || 'N/A'}</span>
                  </td>
                  <td>
                    <select 
                      className={`status-select status-${promotion.status?.toLowerCase()}`}
                      value={promotion.status || 'DRAFT'}
                      onChange={(e) => handleUpdateStatus(promotion, e.target.value)}
                    >
                      <option value="DRAFT">DRAFT</option>
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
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
                      <button 
                        className="btn-icon view" 
                        onClick={() => handleViewDetail(promotion)}
                        title="Xem chi tiết"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                          <circle cx="12" cy="12" r="3"/>
                        </svg>
                      </button>
                      <button 
                        className="btn-icon stats" 
                        onClick={() => handleViewStats(promotion)}
                        title="Thống kê"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="12" y1="20" x2="12" y2="10"/>
                          <line x1="18" y1="20" x2="18" y2="4"/>
                          <line x1="6" y1="20" x2="6" y2="16"/>
                        </svg>
                      </button>
                      <button 
                        className="btn-icon coupons" 
                        onClick={() => handleViewCoupons(promotion)}
                        title="Xem coupons"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                          <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
                          <line x1="12" y1="22.08" x2="12" y2="12"/>
                        </svg>
                      </button>
                      <button 
                        className="btn-icon edit" 
                        onClick={() => handleEdit(promotion)}
                        title="Chỉnh sửa"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </button>
                      <button 
                        className="btn-icon delete" 
                        onClick={() => handleDelete(promotion)}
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
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId !== null ? 'Chỉnh Sửa Promotion' : 'Tạo Promotion Mới'}</h2>
              <button className="btn-close" onClick={() => setShowModal(false)}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Franchise ID *</label>
                <input
                  type="number"
                  name="franchiseId"
                  value={formData.franchiseId}
                  onChange={handleInputChange}
                  required
                  min="1"
                  placeholder="Nhập ID franchise (VD: 1)"
                />
                <small className="form-hint">ID phải lớn hơn 0</small>
              </div>

              <div className="form-group">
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

              <div className="form-group">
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
                <label>Loại Giảm Giá *</label>
                <input
                  type="text"
                  name="discountType"
                  value={formData.discountType}
                  onChange={handleInputChange}
                  required
                  placeholder="VD: percentage, fixed, buy-one-get-one"
                />
                <small className="form-hint">Loại khuyến mãi áp dụng</small>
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

              <div className="form-actions">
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
          <div className="modal-content detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Chi Tiết Promotion</h2>
              <button className="btn-close" onClick={() => setShowDetailModal(false)}>×</button>
            </div>

            <div className="detail-content">
              <div className="detail-row">
                <label>ID:</label>
                <span>{selectedPromotion.id}</span>
              </div>

              <div className="detail-row">
                <label>Franchise ID:</label>
                <span>#{selectedPromotion.franchiseId}</span>
              </div>

              <div className="detail-row">
                <label>Tên Promotion:</label>
                <span className="detail-name">{selectedPromotion.name}</span>
              </div>

              <div className="detail-row">
                <label>Mô Tả:</label>
                <span>{selectedPromotion.description}</span>
              </div>

              <div className="detail-row">
                <label>Loại:</label>
                <span className="discount-badge">{selectedPromotion.type || 'N/A'}</span>
              </div>

              <div className="detail-row">
                <label>Trạng Thái:</label>
                <span className={`status-badge status-${selectedPromotion.status?.toLowerCase()}`}>
                  {selectedPromotion.status}
                </span>
              </div>

              <div className="detail-row">
                <label>Ngày Bắt Đầu:</label>
                <span>{formatDate(selectedPromotion.startDate)}</span>
              </div>

              <div className="detail-row">
                <label>Ngày Kết Thúc:</label>
                <span>{formatDate(selectedPromotion.endDate)}</span>
              </div>

              <div className="detail-row">
                <label>Hoạt Động:</label>
                <span>{selectedPromotion.isActive ? 'Có' : 'Không'}</span>
              </div>

              {selectedPromotion.createdAt && (
                <div className="detail-row">
                  <label>Ngày Tạo:</label>
                  <span>{formatDate(selectedPromotion.createdAt)}</span>
                </div>
              )}

              {selectedPromotion.updatedAt && (
                <div className="detail-row">
                  <label>Cập Nhật Lần Cuối:</label>
                  <span>{formatDate(selectedPromotion.updatedAt)}</span>
                </div>
              )}
            </div>

            <div className="form-actions">
              <button className="btn-cancel" onClick={() => setShowDetailModal(false)}>
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Stats Modal */}
      {showStatsModal && selectedPromotion && promotionStats && (
        <div className="modal-overlay" onClick={() => setShowStatsModal(false)}>
          <div className="modal-content stats-modal" onClick={(e) => e.stopPropagation()}>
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
          <div className="modal-content coupons-modal" onClick={(e) => e.stopPropagation()}>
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
                        <td>{coupon.discountType}</td>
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
