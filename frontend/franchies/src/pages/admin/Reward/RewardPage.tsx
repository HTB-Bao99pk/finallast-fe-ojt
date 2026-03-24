import React, { useState, useEffect } from 'react';
import { getRewards, deleteReward } from '../../../services/RewardService';
import RewardDetailModal from '../../../components/RewardDetailModal';
import './RewardPage.css';

export default function RewardPage() {
  const [rewards, setRewards] = useState([]);
  const [selectedReward, setSelectedReward] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [loading, setLoading] = useState(true);
  const [modalMode, setModalMode] = useState<'view' | 'create' | 'edit'>('view');

  useEffect(() => {
    fetchRewards();
  }, []);

  const fetchRewards = async () => {
    try {
      setLoading(true);
      const data = await getRewards();
      setRewards(data);
    } catch (error) {
      console.error('Lỗi load reward', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Bạn chắc chắn muốn xoá reward?')) return;

    try {
      await deleteReward(id);
      fetchRewards();
    } catch (err) {
      console.error('Delete error', err);
    }
  };

  const handleView = (reward: any) => {
  setSelectedReward(reward);
  setModalMode('view');
  setShowDetail(true);
};

const handleEdit = (reward: any) => {
  setSelectedReward(reward);
  setModalMode('edit');
  setShowDetail(true);
};

const handleCreate = () => {
  setSelectedReward(null);
  setModalMode('create');
  setShowDetail(true);
};

  return (
    <div className="reward-management">
      <div className="page-header">
        <div className="header-content">
          <h1>Quản Lý Reward</h1>
          <p>Tạo và quản lý phần thưởng khách hàng</p>
        </div>
        <button className="btn-create" onClick={handleCreate}>
          <span>+</span> Tạo Reward Mới
        </button>
      </div>

      <div className="rewards-table-container">
        <table className="rewards-table">
          <thead>
            <tr>
              <th>FRANCHISE ID</th>
              <th>TÊN REWARD</th>
              <th>POINTS YÊU CẦU</th>
              <th>TRẠNG THÁI</th>
              <th>THAO TÁC</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>
                  Đang tải...
                </td>
              </tr>
            ) : rewards.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>
                  Không có reward nào
                </td>
              </tr>
            ) : (
              rewards.map((reward: any) => (
                <tr key={reward.id}>
                  <td>#{reward.franchiseId}</td>
                  <td>
                    <div className="reward-name">{reward.name}</div>
                    {reward.description && (
                      <div className="reward-description">{reward.description}</div>
                    )}
                  </td>
                  <td>{reward.requiredPoints.toLocaleString()}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        reward.active ? 'status-active' : 'status-inactive'
                      }`}
                    >
                      {reward.active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button
                        className="btn-icon view"
                        onClick={() => handleView(reward)}
                        title="Xem chi tiết"
                      >
                        👁
                      </button>
                      <button className="btn-icon edit"
                      title="Chỉnh sửa"
                      onClick={() => handleEdit(reward)}>
                        ✏
                      </button>
                      <button
                        className="btn-icon delete"
                        onClick={() => handleDelete(reward.id)}
                        title="Xóa"
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showDetail && (
    <RewardDetailModal
        reward={selectedReward}
        mode={modalMode}
        onClose={() => setShowDetail(false)}
        onSuccess={fetchRewards}
    />
    )}
    </div>
  );
}