import { useState, useEffect } from 'react';
import RewardCard from '../../../components/RewardCard';
import CategoryFilter from '../../../components/CategoryFilter';
import RedemptionConfirmModal from '../../../components/RedemptionConfirmModal';
import RedemptionSuccessModal from '../../../components/RedemptionSuccessModal';
import PointsBalanceModal from '../../../components/PointsBalanceModal';
import { RewardCategory } from '../../../types/reward';
import type { Reward, CustomerLoyalty, PointRange } from '../../../types/reward';
import { confirmRedeem } from '../../../services/redemptionService';
import './RedeemPoints.css';
import { getActiveRewards } from '../../../services/rewardService';


const mockCustomerLoyalty: CustomerLoyalty = {
  pointsAvailable: 24550,
  currentTier: 'Platinum Member',
  pointsToNextReward: 40,
};

const pointRanges: PointRange[] = [
  { label: 'Under 500 pts', min: 0, max: 500 },
  { label: '500 - 2,000 pts', min: 500, max: 2000 },
  { label: '2,000+ pts', min: 2000 },
];

const RedeemPoints = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>(RewardCategory.ALL);
  const [selectedPointRange, setSelectedPointRange] = useState<PointRange | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('Recommended');
  
  // Modal states
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [currentBalance, setCurrentBalance] = useState(mockCustomerLoyalty.pointsAvailable);
  const [transactionId, setTransactionId] = useState('');

  const itemsPerPage = 6;

  const [qrCode, setQrCode] = useState<string>('');

  const [rewards, setRewards] = useState<Reward[]>([]);

  useEffect(() => {
  fetchRewards();
}, []);

const fetchRewards = async () => {
  try {
    const data = await getActiveRewards();
    console.log("REWARD DATA:", data);

    // convert data BE -> format FE
    const formatted = data.map((item: any) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      pointsCost: item.requiredPoints,
      category: RewardCategory.FOOD_DRINK, // tạm fix vì BE chưa có category
      imageUrl: item.imageUrl,
      inStock: item.active
    }));

    setRewards(formatted);

  } catch (error) {
    console.error("Fetch rewards error:", error);
  }
};

  // Lọc rewards dựa vào category, point range và search query
  const filteredRewards = rewards.filter((reward) => {
    const matchesCategory = 
      selectedCategory === (RewardCategory.ALL as string) || reward.category === selectedCategory;
    
    const matchesPointRange = !selectedPointRange || 
      (reward.pointsCost >= selectedPointRange.min && 
       (!selectedPointRange.max || reward.pointsCost <= selectedPointRange.max));
    
    const matchesSearch = !searchQuery || 
      reward.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reward.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesPointRange && matchesSearch;
  });

  // Đếm số lượng rewards theo category
  const categoryCounts = [
    { category: RewardCategory.ALL as string, count: rewards.length },
    { category: RewardCategory.FOOD_DRINK as string, count: rewards.filter(r => r.category === (RewardCategory.FOOD_DRINK as string)).length },
    { category: RewardCategory.RETAIL as string, count: rewards.filter(r => r.category === (RewardCategory.RETAIL as string)).length },
    { category: RewardCategory.EXPERIENCES as string, count: rewards.filter(r => r.category === (RewardCategory.EXPERIENCES as string)).length },
    { category: RewardCategory.GIFT_CARDS as string, count: rewards.filter(r => r.category === (RewardCategory.GIFT_CARDS as string)).length },
  ];

  // Phân trang
  const totalPages = Math.ceil(filteredRewards.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedRewards = filteredRewards.slice(startIndex, startIndex + itemsPerPage);

  const handleRedeem = (reward: Reward) => {
    console.log("SELECTED REWARD:", reward);
    setSelectedReward(reward);
    setShowConfirmModal(true);
  };

  const handleConfirmRedemption = async () => {
  if (!selectedReward) return;

  try {
    const res = await confirmRedeem(selectedReward.id);

    console.log("API RESPONSE:", res);

      const txnId = res.redemptionCode || "";
      const qr = res.qrImage || "";

    setTransactionId(txnId);
    setQrCode(qr);

    // trừ điểm local
    const newBalance = currentBalance - selectedReward.pointsCost;
    setCurrentBalance(newBalance);

    setShowConfirmModal(false);
    setShowSuccessModal(true);

  } catch (error: any) {
  console.error("Redeem failed:", error);

  let message = "Redeem failed. Please try again.";

  if (error.response?.data?.error?.details) {
    message = error.response.data.error.details;
  }

  alert(message);
}
};

  const handleCancelRedemption = () => {
    setShowConfirmModal(false);
    setSelectedReward(null);
  };

  const handleViewHistory = () => {
    setShowSuccessModal(false);
    // Navigate to history page
    alert('Navigating to History page...');
  };

  const handleBackToRewards = () => {
    setShowSuccessModal(false);
    setSelectedReward(null);
  };

  return (
    <div className="redeem-points-page">
      {/* Header */}
      <header className="page-header">
        <div className="logo">
          {/* <span className="logo-icon">💎</span> */}
          <span className="logo-text">FPT Rewards</span>
        </div>
        <nav className="main-nav">
          <a href="#" className="nav-link">Dashboard</a>
          <a href="#" className="nav-link active">Redeem Points</a>
          <a href="#" className="nav-link">History</a>
        </nav>
        <div className="user-info">
          <button
            className="check-balance-btn"
            onClick={() => setShowBalanceModal(true)}
          >
            💎 Kiểm tra điểm
          </button>
          <span className="welcome-text">Welcome back</span>
          <span className="user-name">Alexandra Doe</span>
          <div className="user-avatar">A</div>
        </div>
      </header>

      <div className="page-content">
        {/* Loyalty Balance Section */}
        <div className="loyalty-balance-section">
          <div className="balance-card">
            <div className="balance-info">
              <h2 className="balance-label">LOYALTY BALANCE</h2>
              <div className="balance-amount">
                {currentBalance.toLocaleString()}{' '}
                <span className="points-label">Points Available</span>
              </div>
              {/* <p className="balance-note">
                <span className="check-icon">✓</span>
                Valid across all franchise locations globally.
              </p> */}
            </div>
            <div className="tier-badge">
              <div className="tier-icon">👑</div>
              <div className="tier-info">
                <span className="tier-status">CURRENT TIER</span>
                <span className="tier-name">{mockCustomerLoyalty.currentTier}</span>
                <span className="tier-progress">
                  Next Reward<br />
                  <strong>In {mockCustomerLoyalty.pointsToNextReward} pts</strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="main-content">
          {/* Sidebar Filter */}
          <aside className="sidebar">
            <CategoryFilter
              categories={categoryCounts}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              pointRanges={pointRanges}
              selectedPointRange={selectedPointRange}
              onPointRangeChange={setSelectedPointRange}
            />
          </aside>

          {/* Rewards Grid */}
          <div className="rewards-section">
            {/* Search and Sort Bar */}
            <div className="controls-bar">
              <div className="search-box">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  placeholder="Search rewards..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>
              <div className="sort-controls">
                <label className="sort-label">Sort by:</label>
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                  className="sort-select"
                >
                  <option>Recommended</option>
                  <option>Points: Low to High</option>
                  <option>Points: High to Low</option>
                  <option>Newest First</option>
                </select>
              </div>
            </div>

            {/* Rewards Grid */}
            <div className="rewards-grid">
              {paginatedRewards.map((reward) => (
                <RewardCard key={reward.id} reward={reward} onRedeem={handleRedeem} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="page-btn"
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                >
                  ‹
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    className={`page-btn ${page === currentPage ? 'active' : ''}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
                <button
                  className="page-btn"
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                >
                  ›
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="page-footer">
        <div className="footer-content">
          <div className="footer-brand">
            {/* <span className="logo-icon">💎</span> */}
            <span className="logo-text">FPT Rewards</span>
            <p className="footer-description">
              Rewarding loyal customers across our franchises globally. 
              Earn, redeem, and enjoy exclusive benefits.
            </p>
          </div>
          <div className="footer-links">
            <div className="footer-column">
              <h4>Support</h4>
              <a href="#">FAQ</a>
              <a href="#">Contact Us</a>
              <a href="#">Terms of Subscription</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2024 LuxeFranchise Group. All rights reserved.</p>
          <button className="theme-toggle">🌙</button>
        </div>
      </footer>

      {/* Modals */}
      {showConfirmModal && selectedReward && (
        <RedemptionConfirmModal
          reward={selectedReward}
          currentBalance={currentBalance}
          onConfirm={handleConfirmRedemption}
          onCancel={handleCancelRedemption}
        />
      )}

      {showSuccessModal && selectedReward && (
        <RedemptionSuccessModal
          reward={selectedReward}
          newBalance={currentBalance}
          transactionId={transactionId}
          onViewHistory={handleViewHistory}
          onBackToRewards={handleBackToRewards}
          qrCode={qrCode}
        />
      )}

      {showBalanceModal && (
        <PointsBalanceModal
          onClose={() => setShowBalanceModal(false)}
        />
      )}
    </div>
  );
};

export default RedeemPoints;
