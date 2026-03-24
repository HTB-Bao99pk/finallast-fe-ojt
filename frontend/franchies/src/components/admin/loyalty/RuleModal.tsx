import { useEffect, useState } from "react";
import type { EventType, LoyaltyRuleRequest, LoyaltyRuleResponse } from "../../../types/Loyalty";
import { EVENT_TYPES, EVENT_TYPE_ICONS, FRANCHISE_ID, FRANCHISE_OPTIONS, NO_DATE_EVENTS } from "./constants";
import { loyaltyStyles as styles } from "./styles";

interface RuleModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: LoyaltyRuleRequest, franchiseId: string) => Promise<void>;
  initial?: LoyaltyRuleResponse | null;
  existingRules: LoyaltyRuleResponse[];
}

export default function RuleModal({ open, onClose, onSave, initial, existingRules }: RuleModalProps) {
  const now = new Date().toISOString().slice(0, 16);

  const [form, setForm] = useState<LoyaltyRuleRequest>({
    name: "",
    eventType: "ORDER",
    pointMultiplier: 1,
    fixedPoints: 0,
    isActive: true,
    startDate: now,
    endDate: now,
    expiryDays: 1,
  });
  const [franchiseId, setFranchiseId] = useState(FRANCHISE_ID);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const needsDate = !NO_DATE_EVENTS.includes(form.eventType);
  const needsExpiry = form.eventType === "REDEMPTION";

  const conflictingRule = !initial
    ? existingRules.find((r) => r.eventType === form.eventType && r.isActive)
    : null;

  useEffect(() => {
    if (initial) {
      setForm({
        name: initial.name || "",
        eventType: initial.eventType,
        pointMultiplier: initial.pointMultiplier ?? 1,
        fixedPoints: initial.fixedPoints ?? 0,
        isActive: initial.isActive ?? true,
        startDate: initial.startDate?.slice(0, 16) || now,
        endDate: initial.endDate?.slice(0, 16) || now,
        expiryDays: initial.expiryDays ?? 1,
      });
      setFranchiseId(initial.franchiseId || FRANCHISE_ID);
    } else {
      setForm({
        name: "",
        eventType: "ORDER",
        pointMultiplier: 1,
        fixedPoints: 0,
        isActive: true,
        startDate: now,
        endDate: now,
        expiryDays: 1,
      });
      setFranchiseId(FRANCHISE_ID);
    }
  }, [initial, open]);

  if (!open) return null;

  const handleSubmit = async () => {
    setSubmitError(null);

    if (!form.name.trim()) {
      setSubmitError("Rule name is required.");
      return;
    }

    if (!franchiseId || franchiseId.trim().length === 0) {
      setSubmitError("Franchise ID is required.");
      return;
    }

    if (!Number.isFinite(form.pointMultiplier) || form.pointMultiplier < 0) {
      setSubmitError("Point multiplier must be a valid number >= 0.");
      return;
    }

    if (!Number.isFinite(form.fixedPoints) || form.fixedPoints < 0) {
      setSubmitError("Fixed points must be a valid number >= 0.");
      return;
    }

    if (needsDate && form.startDate && form.endDate && form.startDate > form.endDate) {
      setSubmitError("Start date must be before end date.");
      return;
    }

    if (needsExpiry && (!Number.isFinite(form.expiryDays) || (form.expiryDays ?? 0) <= 0)) {
      setSubmitError("Expiry days must be greater than 0 for REDEMPTION.");
      return;
    }

    setLoading(true);
    try {
      let payload: LoyaltyRuleRequest = {
        name: form.name.trim(),
        eventType: form.eventType,
        pointMultiplier: form.pointMultiplier,
        fixedPoints: form.fixedPoints,
        isActive: form.isActive,
      };

      if (needsDate) {
        payload = { ...payload, startDate: form.startDate, endDate: form.endDate };
      }

      if (needsExpiry) {
        payload = { ...payload, expiryDays: form.expiryDays };
      }

      await onSave(payload, franchiseId.trim());
      onClose();
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error?.details ||
        error?.message ||
        "Create rule failed. Please check server logs.";
      setSubmitError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={{ ...styles.modal, maxWidth: 520 }}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>{initial ? "Cập Nhật Rule" : "Tạo Rule Mới"}</h2>
          <button onClick={onClose} style={styles.closeBtn}>x</button>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Franchise</label>
          <select
            style={styles.input}
            value={franchiseId}
            onChange={(e) => setFranchiseId(e.target.value)}
          >
            {FRANCHISE_OPTIONS.map((franchise) => (
              <option key={franchise.id} value={franchise.id}>
                {franchise.label}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Tên Rule</label>
          <input
            style={styles.input}
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="VD: Tích điểm mua hàng..."
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Event Type</label>
          {initial ? (
            <div style={{ ...styles.input, background: "#f1f5f9", color: "#64748b" }}>
              {initial.eventType} (không thể đổi)
            </div>
          ) : (
            <select
              style={styles.input}
              value={form.eventType}
              onChange={(e) => setForm((f) => ({ ...f, eventType: e.target.value as EventType }))}
            >
              {EVENT_TYPES.map((eventType) => (
                <option key={eventType} value={eventType}>
                  {EVENT_TYPE_ICONS[eventType]} {eventType}
                </option>
              ))}
            </select>
          )}
        </div>

        {conflictingRule && (
          <div
            style={{
              background: "#fff7ed",
              border: "1px solid #fed7aa",
              borderRadius: 6,
              padding: "10px 14px",
              marginBottom: 16,
              fontSize: 13,
              color: "#c2410c",
            }}
          >
            Event {form.eventType} đã có rule đang active: {conflictingRule.name || conflictingRule.eventType}
          </div>
        )}

        {submitError && (
          <div
            style={{
              background: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: 6,
              padding: "10px 14px",
              marginBottom: 16,
              fontSize: 13,
              color: "#b91c1c",
            }}
          >
            {submitError}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Point Multiplier</label>
            <input
              style={styles.input}
              type="number"
              min={0}
              step={0.1}
              value={form.pointMultiplier}
              onChange={(e) => setForm((f) => ({ ...f, pointMultiplier: Number(e.target.value) }))}
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Fixed Points</label>
            <input
              style={styles.input}
              type="number"
              min={0}
              value={form.fixedPoints}
              onChange={(e) => setForm((f) => ({ ...f, fixedPoints: Number(e.target.value) }))}
            />
          </div>
        </div>

        {needsDate ? (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Ngày bắt đầu</label>
              <input
                style={styles.input}
                type="datetime-local"
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Ngày kết thúc</label>
              <input
                style={styles.input}
                type="datetime-local"
                value={form.endDate}
                onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
              />
            </div>
          </div>
        ) : null}

        {needsExpiry ? (
          <div style={styles.formGroup}>
            <label style={styles.label}>Expiry Days (chỉ áp dụng redeem)</label>
            <input
              style={styles.input}
              type="number"
              min={1}
              value={form.expiryDays ?? 1}
              onChange={(e) => setForm((f) => ({ ...f, expiryDays: Number(e.target.value) }))}
            />
          </div>
        ) : null}

        <div style={styles.formGroup}>
          <label style={{ ...styles.label, display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              style={{ width: 16, height: 16 }}
            />
            Kích hoạt Rule ngay
          </label>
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
