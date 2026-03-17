import { createReward, updateReward } from "../services/rewardService";
import { useState, useEffect } from "react";

interface RewardDetailModalProps {
  reward: any | null;
  mode: "view" | "create" | "edit";
  onClose: () => void;
  onSuccess: () => Promise<void>;
}


export default function RewardDetailModal({
  reward,
  mode,
  onClose,
  onSuccess
}: RewardDetailModalProps) {

  const isView = mode === "view";
  const isEdit = mode === "edit";
  const isCreate = mode === "create";
  const BASE_IMAGE_URL = "http://localhost:8083/api/v1/uploads/rewards/";
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  const [formData, setFormData] = useState({
    franchiseId: "",
    name: "",
    description: "",
    requiredPoints: "",
    active: true,
    imageUrl: null as File | string | null
  });

  const [error, setError] = useState("");

  useEffect(() => {
    if (reward && (isEdit || isView)) {
      setFormData({
        franchiseId: reward.franchiseId || "",
        name: reward.name || "",
        description: reward.description || "",
        requiredPoints: reward.requiredPoints || "",
        active: reward.active ?? true,
        imageUrl: reward.imageUrl || null
      });
      setError(""); // Clear error khi load reward mới
    }
  }, [reward, mode]);

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleSubmit = async () => {
    try {
      // Kiểm tra có lỗi file size không
      if (error) {
        alert("Vui lòng sửa lỗi trước khi lưu!");
        return;
      }

      // Loại bỏ imageUrl nếu nó là string (URL cũ)
      const submitData = {
        ...formData,
        franchiseId: Number(formData.franchiseId),
        requiredPoints: Number(formData.requiredPoints)
      };
      
      const finalData = typeof submitData.imageUrl === "string"
        ? (() => {
            const { imageUrl, ...rest } = submitData;
            return rest;
          })()
        : submitData;

      if (isCreate) {
        await createReward(finalData);
      }

      if (isEdit && reward?.id) {
        await updateReward(reward.id, finalData);
      }

      await onSuccess();
      onClose();

    } catch (error: any) {
      console.error("Save reward error", error);
      
      // Handle 413 Payload Too Large error
      if (error.response?.status === 413) {
        setError("File hoặc dữ liệu quá lớn. Vui lòng kiểm tra lại ảnh hoặc thông tin!");
      } else {
        setError("Có lỗi xảy ra: " + (error.response?.data?.message || error.message));
      }
    }
  };

  return (
    <div className="modal-overlay">

      <div className="modal">
        <div className="modal-header">
          <h3>
            {isView && "Chi Tiết Reward"}
            {isCreate && "Tạo Reward"}
            {isEdit && "Chỉnh Sửa Reward"}
          </h3>
          <span onClick={onClose}>×</span>
        </div>


        <div className="modal-content">

          {!isCreate && reward && (
            <div className="modal-row">
              <label>ID:</label>
              <div className="modal-field-display">{reward.id}</div>
            </div>
          )}

          <div className="modal-row">
            <label>Franchise ID</label>
            {isView ? (
              <div className="modal-field-display">{formData.franchiseId}</div>
            ) : (
              <input
                name="franchiseId"
                value={formData.franchiseId}
                onChange={handleChange}
                className="modal-field-input"
              />
            )}
          </div>

          <div className="modal-row">
            <label>Name</label>
            {isView ? (
              <div className="modal-field-display">{formData.name}</div>
            ) : (
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="modal-field-input"
              />
            )}
          </div>

          <div className="modal-row">
            <label>Required Points</label>
            {isView ? (
              <div className="modal-field-display">{formData.requiredPoints}</div>
            ) : (
              <input
                name="requiredPoints"
                type="number"
                value={formData.requiredPoints}
                onChange={handleChange}
                className="modal-field-input"
              />
            )}
          </div>

          <div className="modal-row" style={{ alignItems: 'flex-start' }}>
            <label>Description</label>
            {isView ? (
              <div className="modal-field-display" style={{ background: '#f5f5f5', padding: '8px 12px', borderRadius: '4px', whiteSpace: 'pre-wrap', textAlign: 'left' }}>
                {formData.description}
              </div>
            ) : (
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="modal-field-input"
                style={{ minHeight: '60px', textAlign: 'left' }}
              />
            )}
          </div>

          <div className="modal-row">
            <label>Image</label>
            <input
              type="file"
              name="imageUrl"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  // Kiểm tra kích thước file
                  if (file.size > MAX_FILE_SIZE) {
                    setError(`File quá lớn. Giới hạn: 5MB, File của bạn: ${(file.size / 1024 / 1024).toFixed(2)}MB`);
                    return;
                  }
                  setError(""); // Clear error nếu file hợp lệ
                  setFormData({
                    ...formData,
                    imageUrl: file
                  });
                }
              }}
              disabled={isView}
              className="modal-field-input"
            />
          </div>

          {error && (
            <div style={{ color: '#c5221f', fontSize: '13px', marginBottom: '10px', padding: '8px 12px', background: '#fce8e6', borderRadius: '4px' }}>
              ⚠ {error}
            </div>
          )}

          <div className="modal-row">
            <label></label>
            <label className="modal-checkbox">
              <input
                type="checkbox"
                name="active"
                checked={formData.active}
                onChange={handleChange}
                disabled={isView}
              />
              Active
            </label>
          </div>

          {formData.imageUrl && (
            <div style={{ marginTop: '20px', textAlign: 'center' }}>
              <img
                src={
                    typeof formData.imageUrl === "string"
                    ? formData.imageUrl.startsWith("http")
                        ? formData.imageUrl
                        : BASE_IMAGE_URL + formData.imageUrl
                    : URL.createObjectURL(formData.imageUrl)
                }
                alt="reward"
                className="modal-image"
                />
            </div>
          )}

        </div>

        {!isView && (
          <div className="modal-footer">

            <button className="btn-cancel" onClick={onClose}>
              Huỷ
            </button>

            <button className="btn-save" onClick={handleSubmit} disabled={!!error} style={{ opacity: error ? 0.5 : 1, cursor: error ? 'not-allowed' : 'pointer' }}>
              {isCreate ? "Tạo Reward" : "Cập Nhật"}
            </button>

          </div>
        )}

      </div>

    </div>
  );
}