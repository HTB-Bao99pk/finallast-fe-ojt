import { useMemo, useState } from 'react';
import { Download, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import MainLayout from '../../../layouts/MainLayout';
import './RedemptionHistory.css';
import type { RedemptionHistory, RedemptionSummary, RedemptionFilters } from '../../../types/redemption';
import { RedemptionStatus } from '../../../types/redemption';

const EMPTY_SUMMARY: RedemptionSummary = {
  totalPointsRedeemed: 0,
  pointsChangePercentage: 0,
  totalRewardsClaimed: 0,
  rewardsChangePercentage: 0,
  pointsExpiringSoon: 0,
  expirationDays: 0,
};

const RedemptionHistoryPage = () => {
  const [summary] = useState<RedemptionSummary>(EMPTY_SUMMARY);
  const [history] = useState<RedemptionHistory[]>([]);
  const [filters, setFilters] = useState<RedemptionFilters>({
    searchQuery: '',
    status: 'All',
    dateRange: 'Last 30 Days',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const matchesSearch = item.rewardName.toLowerCase().includes(filters.searchQuery.toLowerCase());
      const matchesStatus = filters.status === 'All' || item.status === filters.status;
      return matchesSearch && matchesStatus;
    });
  }, [history, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredHistory.length / itemsPerPage));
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
    console.log('Exporting redemption history CSV...');
  };

  return (
    <MainLayout userRole="user">
      <div className="redemption-history-content">
        <header className="page-header">
          <div>
            <h1 className="page-title">Lich su doi thuong</h1>
            <p className="page-subtitle">Theo doi phan thuong va diem su dung theo thoi gian.</p>
          </div>
          <button className="export-button" onClick={handleExportCSV}>
            <Download size={18} />
            Xuat CSV
          </button>
        </header>

        <div className="summary-cards">
          <div className="summary-card">
            <div className="summary-label">Tong Diem Da Doi</div>
            <div className="summary-value">{summary.totalPointsRedeemed.toLocaleString()}</div>
            <div className="summary-change">0% thang nay</div>
          </div>

          <div className="summary-card">
            <div className="summary-label">Tong Phan Thuong Nhan</div>
            <div className="summary-value">{summary.totalRewardsClaimed}</div>
            <div className="summary-change">0% thang nay</div>
          </div>

          <div className="summary-card">
            <div className="summary-label">Diem Sap Het Han</div>
            <div className="summary-value">{summary.pointsExpiringSoon}</div>
            <div className="summary-change warning">Khong co du lieu</div>
          </div>
        </div>

        <div className="filters-section">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Tim kiem phan thuong..."
              value={filters.searchQuery}
              onChange={(e) => {
                setFilters({ ...filters, searchQuery: e.target.value });
                setCurrentPage(1);
              }}
              className="search-input"
            />
          </div>

          <select
            className="filter-select"
            value={filters.status}
            onChange={(e) => {
              setFilters({ ...filters, status: e.target.value });
              setCurrentPage(1);
            }}
          >
            <option value="All">Trang thai: Tat ca</option>
            <option value={RedemptionStatus.CLAIMED}>Da nhan</option>
            <option value={RedemptionStatus.SHIPPED}>Dang giao</option>
            <option value={RedemptionStatus.USED}>Da su dung</option>
            <option value={RedemptionStatus.EXPIRED}>Het han</option>
            <option value={RedemptionStatus.DELIVERED}>Da giao</option>
          </select>

          <select
            className="filter-select"
            value={filters.dateRange}
            onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
          >
            <option value="Last 7 Days">Ngay: 7 ngay qua</option>
            <option value="Last 30 Days">Ngay: 30 ngay qua</option>
            <option value="Last 90 Days">Ngay: 90 ngay qua</option>
            <option value="Last Year">Ngay: Nam qua</option>
            <option value="All Time">Ngay: Tat ca</option>
          </select>

          <div className="results-count">
            {filteredHistory.length === 0
              ? 'Khong co du lieu'
              : `Hien thi ${startIndex + 1}-${Math.min(endIndex, filteredHistory.length)} cua ${filteredHistory.length}`}
          </div>
        </div>

        <div className="history-table-container">
          <table className="history-table">
            <thead>
              <tr>
                <th>Ngay</th>
                <th>Ten Phan Thuong</th>
                <th>Diem Da Dung</th>
                <th>Trang Thai</th>
                <th>Thao Tac</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="date-column">Khong co lich su doi thuong.</td>
                </tr>
              ) : (
                currentItems.map((item) => (
                  <tr key={item.id}>
                    <td className="date-column">{item.date}</td>
                    <td className="reward-column">
                      <div className="reward-cell">
                        <span className="reward-icon">{item.rewardIcon || ''}</span>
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
                      <button className="view-details-button">Xem Chi Tiet</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <button
            className="pagination-button"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft size={18} />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <button
              key={pageNum}
              className={`pagination-number ${currentPage === pageNum ? 'active' : ''}`}
              onClick={() => setCurrentPage(pageNum)}
            >
              {pageNum}
            </button>
          ))}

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
