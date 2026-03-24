import { useEffect, useState } from "react";
import type { CreateLoyaltyTierRequest, LoyaltyTierResponse, TierName } from "../../../types/Loyalty";
import { FRANCHISE_ID, FRANCHISE_OPTIONS, TIER_NAMES, TIER_POINTS } from "./constants";
import { loyaltyStyles as styles } from "./styles";

interface TierModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: CreateLoyaltyTierRequest) => Promise<void>;
  initial?: LoyaltyTierResponse | null;
}

export default function TierModal({ open, onClose, onSave, initial }: TierModalProps) {
  const [form, setForm] = useState<CreateLoyaltyTierRequest>({
    franchiseId: FRANCHISE_ID,
    name: "BRONZE",
    tierMultiplier: 1,
    benefits: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initial) {
      setForm({
        franchiseId: initial.franchiseId,
        name: initial.name,
        tierMultiplier: initial.tierMultiplier,
        benefits: initial.benefits,
      });
    } else {
      setForm({ franchiseId: FRANCHISE_ID, name: "BRONZE", tierMultiplier: 1, benefits: "" });
    }
  }, [initial, open]);

  if (!open) return null;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>{initial ? "Cập Nhật Tier" : "Tạo Tier Mới"}</h2>
          <button onClick={onClose} style={styles.closeBtn}>x</button>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Franchise</label>
          <select
            style={styles.input}
            value={form.franchiseId}
            onChange={(e) => setForm((f) => ({ ...f, franchiseId: e.target.value }))}
          >
            {FRANCHISE_OPTIONS.map((franchise) => (
              <option key={franchise.id} value={franchise.id}>
                {franchise.label}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Tên Tier</label>
          {initial ? (
            <div style={{ ...styles.input, background: "#f1f5f9", color: "#64748b" }}>
              {initial.name} (không thể đổi)
            </div>
          ) : (
            <select
              style={styles.input}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value as TierName }))}
            >
              {TIER_NAMES.map((name) => (
                <option key={name} value={name}>
                  {name} (min {TIER_POINTS[name]} pts)
                </option>
              ))}
            </select>
          )}
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Hệ số nhân điểm (Multiplier)</label>
          <input
            style={styles.input}
            type="number"
            min={1}
            step={0.1}
            value={form.tierMultiplier}
            onChange={(e) => setForm((f) => ({ ...f, tierMultiplier: Number(e.target.value) }))}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Quyền lợi (Benefits)</label>
          <textarea
            style={{ ...styles.input, height: 80, resize: "vertical" }}
            value={form.benefits}
            onChange={(e) => setForm((f) => ({ ...f, benefits: e.target.value }))}
            placeholder="VD: Miễn phí giao hàng, ưu tiên hỗ trợ..."
          />
        </div>

        <div style={styles.modalFooter}>
          <button onClick={onClose} style={styles.btnSecondary}>Hủy</button>
          <button onClick={handleSubmit} style={styles.btnPrimary} disabled={loading}>
            {loading ? "Đang lưu..." : initial ? "Cập Nhật" : "Tạo Mới"}
          </button>
        </div>
      </div>
    </div>
  );
}
