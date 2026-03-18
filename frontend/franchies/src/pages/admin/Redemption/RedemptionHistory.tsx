import { useState } from 'react';
import { Download, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import MainLayout from '../../../layouts/MainLayout';
import './RedemptionHistory.css';
import type { RedemptionHistory, RedemptionSummary, RedemptionFilters } from '../../../types/redemption';
import { RedemptionStatus } from '../../../types/redemption';

// Mock data - in production, fetch from API
const mockSummary: RedemptionSummary = {
  totalPointsRedeemed: 15450,
  pointsChangePercentage: 12,
  totalRewardsClaimed: 24,
  rewardsChangePercentage: 5,
  pointsExpiringSoon: 350,
  expirationDays: 7,
};

const mockRedemptionHistory: RedemptionHistory[] = [
  {
    id: 1,
    date: 'Oct 24, 2023',
    rewardName: 'Amazon $50 Gift Card',
    rewardIcon: '🎁',
    pointsSpent: 5000,
    status: RedemptionStatus.CLAIMED,
  },
  {
    id: 2,
    date: 'Oct 10, 2023',
    rewardName: 'Premium Coffee Mug',
    rewardIcon: '☕',
    pointsSpent: 1200,
    status: RedemptionStatus.SHIPPED,
  },
  {
    id: 3,
    date: 'Sep 28, 2023',
    rewardName: '1 Month Subscription',
    rewardIcon: '🎵',
    pointsSpent: 2500,
    status: RedemptionStatus.USED,
  },
  {
    id: 4,
    date: 'Sep 15, 2023',
    rewardName: 'Discount Voucher 20%',
    rewardIcon: '🎫',
    pointsSpent: 800,
    status: RedemptionStatus.EXPIRED,
  },
  {
    id: 5,
    date: 'Aug 30, 2023',
    rewardName: 'Wireless Earbuds',
    rewardIcon: '🎧',
    pointsSpent: 4500,
    status: RedemptionStatus.DELIVERED,
  },
  {
    id: 6,
    date: 'Aug 15, 2023',
    rewardName: 'Premium Roast Coffee',
    rewardIcon: '☕',
    pointsSpent: 450,
    status: RedemptionStatus.CLAIMED,
  },
  {
    id: 7,
    date: 'Aug 01, 2023',
    rewardName: 'VIP Event Pass',
    rewardIcon: '🎟️',
    pointsSpent: 3000,
    status: RedemptionStatus.USED,
  },
  {
    id: 8,
    date: 'Jul 20, 2023',
    rewardName: 'Fitness Tracker',
    rewardIcon: '⌚',
    pointsSpent: 6000,
    status: RedemptionStatus.DELIVERED,
  },
];

const RedemptionHistoryPage = () => {
  const [filters, setFilters] = useState<RedemptionFilters>({
    searchQuery: '',
    status: 'All',
    dateRange: 'Last 30 Days',
  });
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Filter the data
  const filteredHistory = mockRedemptionHistory.filter((item) => {
    const matchesSearch = item.rewardName.toLowerCase().includes(filters.searchQuery.toLowerCase());
    const matchesStatus = filters.status === 'All' || item.status === filters.status;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredHistory.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredHistory.slice(startIndex, endIndex);

  const getStatusClass = (status: RedemptionStatus) => {
    switch (status) {
      case RedemptionStatus.CLAIMED:
      case RedemptionStatus.DELIVERED:
        return 'status-claimed';
      case RedemptionStatus.SHIPPED:
        return 'status-shipped';
      case RedemptionStatus.USED:
        return 'status-used';
      case RedemptionStatus.EXPIRED:
        return 'status-expired';
      default:
        return '';
    }
  };

  const handleExportCSV = () => {
    // Implement CSV export logic
    console.log('Exporting to CSV...');
  };

  return (
    <MainLayout userRole="user">
      <div className="redemption-history-content">
        {/* Header */}
        <header className="page-header">
          <div>
            <h1 className="page-title">Lịch sử đổi thưởng</h1>
            <p className="page-subtitle">Theo dõi phần thưởng và điểm sử dụng theo thời gian.</p>
          </div>
          <button className="export-button" onClick={handleExportCSV}>
            <Download size={18} />
            Xuất CSV
          </button>
        </header>

        {/* Summary Cards */}
        <div className="summary-cards">
          <div className="summary-card">
            <div className="summary-label">Tổng Điểm Đã Đổi</div>
            <div className="summary-value">{mockSummary.totalPointsRedeemed.toLocaleString()}</div>
            <div className="summary-change positive">
              ↗ +{mockSummary.pointsChangePercentage}% tháng này
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-label">Tổng Phần Thưởng Nhận</div>
            <div className="summary-value">{mockSummary.totalRewardsClaimed}</div>
            <div className="summary-change positive">
              ↗ +{mockSummary.rewardsChangePercentage}% tháng này
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-label">Điểm Sắp Hết Hạn</div>
            <div className="summary-value">{mockSummary.pointsExpiringSoon}</div>
            <div className="summary-change warning">
              ⚠️ Hết hạn trong {mockSummary.expirationDays} ngày
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Tìm kiếm phần thưởng..."
              value={filters.searchQuery}
              onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
              className="search-input"
            />
          </div>

          <select
            className="filter-select"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="All">Trạng thái: Tất cả</option>
            <option value={RedemptionStatus.CLAIMED}>Đã nhận</option>
            <option value={RedemptionStatus.SHIPPED}>Đang giao</option>
            <option value={RedemptionStatus.USED}>Đã sử dụng</option>
            <option value={RedemptionStatus.EXPIRED}>Hết hạn</option>
            <option value={RedemptionStatus.DELIVERED}>Đã giao</option>
          </select>

          <select
            className="filter-select"
            value={filters.dateRange}
            onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
          >
            <option value="Last 7 Days">Ngày: 7 ngày qua</option>
            <option value="Last 30 Days">Ngày: 30 ngày qua</option>
            <option value="Last 90 Days">Ngày: 90 ngày qua</option>
            <option value="Last Year">Ngày: Năm qua</option>
            <option value="All Time">Ngày: Tất cả</option>
          </select>

          <div className="results-count">
            Hiển thị {startIndex + 1}-{Math.min(endIndex, filteredHistory.length)} của {filteredHistory.length}
          </div>
        </div>

        {/* History Table */}
        <div className="history-table-container">
          <table className="history-table">
            <thead>
              <tr>
                <th>Ngày</th>
                <th>Tên Phần Thưởng</th>
                <th>Điểm Đã Dùng</th>
                <th>Trạng Thái</th>
                <th>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.map((item) => (
                <tr key={item.id}>
                  <td className="date-column">{item.date}</td>
                  <td className="reward-column">
                    <div className="reward-cell">
                      <span className="reward-icon">{item.rewardIcon}</span>
                      <span className="reward-name">{item.rewardName}</span>
                    </div>
                  </td>
                  <td className="points-column">{item.pointsSpent.toLocaleString()}</td>
                  <td className="status-column">
                    <span className={`status-badge ${getStatusClass(item.status)}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="action-column">
                    <button className="view-details-button">Xem Chi Tiết</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="pagination">
          <button
            className="pagination-button"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft size={18} />
          </button>

          {[...Array(totalPages)].map((_, index) => {
            const pageNum = index + 1;
            // Show first page, last page, current page, and pages around current
            if (
              pageNum === 1 ||
              pageNum === totalPages ||
              (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
            ) {
              return (
                <button
                  key={pageNum}
                  className={`pagination-number ${currentPage === pageNum ? 'active' : ''}`}
                  onClick={() => setCurrentPage(pageNum)}
                >
                  {pageNum}
                </button>
              );
            } else if (pageNum === currentPage - 2 || pageNum === currentPage + 2) {
              return <span key={pageNum} className="pagination-ellipsis">...</span>;
            }
            return null;
          })}

          <button
            className="pagination-button"
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </MainLayout>
  );
};

export default RedemptionHistoryPage;
