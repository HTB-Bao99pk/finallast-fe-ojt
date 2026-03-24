import { useState, useEffect } from "react";
import loyaltyService, {
  type LoyaltyTierResponse,
  type LoyaltyRuleResponse,
  type CreateLoyaltyTierRequest,
  type LoyaltyRuleRequest,
  type TierName,
} from "../../services/loyaltyService";

type Tab = "tier" | "rules";

const TIER_NAMES: TierName[] = ["BRONZE", "SILVER", "GOLD", "PLATINUM"];
const FRANCHISE_ID = 1;

const TIER_COLORS: Record<TierName, { bg: string; text: string; border: string; badge: string }> = {
  BRONZE:   { bg: "#fdf6ee", text: "#92400e", border: "#d97706", badge: "#b45309" },
  SILVER:   { bg: "#f8fafc", text: "#334155", border: "#94a3b8", badge: "#64748b" },
  GOLD:     { bg: "#fefce8", text: "#854d0e", border: "#eab308", badge: "#ca8a04" },
  PLATINUM: { bg: "#f0f9ff", text: "#0c4a6e", border: "#38bdf8", badge: "#0284c7" },
};

const TIER_POINTS: Record<TierName, number> = {
  BRONZE: 0, SILVER: 500, GOLD: 1000, PLATINUM: 2000,
};

const EVENT_TYPE_COLORS: Record<string, { bg: string; color: string }> = {
  ORDER:    { bg: "#fff7ed", color: "#c2410c" },
  REVIEW:   { bg: "#f0fdf4", color: "#15803d" },
  REFERRAL: { bg: "#eff6ff", color: "#1d4ed8" },
  BIRTHDAY: { bg: "#fdf4ff", color: "#9333ea" },
  HOLIDAY:  { bg: "#fff1f2", color: "#e11d48" },
  SPECIAL:  { bg: "#fefce8", color: "#ca8a04" },
};

const EVENT_TYPE_ICONS: Record<string, string> = {
  ORDER: "🛒", REVIEW: "⭐", REFERRAL: "👥",
  BIRTHDAY: "🎂", HOLIDAY: "🎉", SPECIAL: "✨",
};

const NO_DATE_EVENTS = ["ORDER", "REVIEW", "REFERRAL"];

// ===================== MODAL TIER =====================
function TierModal({ open, onClose, onSave, initial }: {
  open: boolean;
  onClose: () => void;
  onSave: (data: CreateLoyaltyTierRequest) => Promise<void>;
  initial?: LoyaltyTierResponse | null;
}) {
  const [form, setForm] = useState<CreateLoyaltyTierRequest>({
    franchiseId: FRANCHISE_ID, name: "BRONZE", tierMultiplier: 1, benefits: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initial) {
      setForm({ franchiseId: initial.franchiseId, name: initial.name, tierMultiplier: initial.tierMultiplier, benefits: initial.benefits });
    } else {
      setForm({ franchiseId: FRANCHISE_ID, name: "BRONZE", tierMultiplier: 1, benefits: "" });
    }
  }, [initial, open]);

  if (!open) return null;

  const handleSubmit = async () => {
    setLoading(true);
    try { await onSave(form); onClose(); } finally { setLoading(false); }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>{initial ? "Cập Nhật Tier" : "Tạo Tier Mới"}</h2>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Franchise ID</label>
          <input style={styles.input} type="number" min={1} value={form.franchiseId}
            onChange={e => setForm(f => ({ ...f, franchiseId: parseInt(e.target.value) }))} />
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Tên Tier</label>
          {initial ? (
            <div style={{ ...styles.input, background: "#f1f5f9", color: "#64748b" }}>{initial.name} (không thể đổi)</div>
          ) : (
            <select style={styles.input} value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value as TierName }))}>
              {TIER_NAMES.map(n => <option key={n} value={n}>{n} (min {TIER_POINTS[n]} pts)</option>)}
            </select>
          )}
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Hệ số nhân điểm (Multiplier)</label>
          <input style={styles.input} type="number" min={1} step={0.1} value={form.tierMultiplier}
            onChange={e => setForm(f => ({ ...f, tierMultiplier: parseFloat(e.target.value) }))} />
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Quyền lợi (Benefits)</label>
          <textarea style={{ ...styles.input, height: 80, resize: "vertical" }} value={form.benefits}
            onChange={e => setForm(f => ({ ...f, benefits: e.target.value }))}
            placeholder="VD: Miễn phí giao hàng, ưu tiên hỗ trợ..." />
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

// ===================== MODAL RULE =====================
function RuleModal({ open, onClose, onSave, initial, existingRules }: {
  open: boolean;
  onClose: () => void;
  onSave: (data: LoyaltyRuleRequest, franchiseId: number) => Promise<void>;
  initial?: LoyaltyRuleResponse | null;
  existingRules: any[];
}) {
  const EVENT_TYPES = ["ORDER", "REVIEW", "REFERRAL", "BIRTHDAY", "HOLIDAY", "SPECIAL"];
  const now = new Date().toISOString().slice(0, 16);

  const [form, setForm] = useState<LoyaltyRuleRequest>({
    name: "", eventType: "ORDER", pointMultiplier: 1, fixedPoints: 0,
    isActive: true, startDate: now, endDate: now,
  });
  const [franchiseId, setFranchiseId] = useState(FRANCHISE_ID);
  const [loading, setLoading] = useState(false);

  const needsDate = !NO_DATE_EVENTS.includes(form.eventType);

  // Cảnh báo nếu event type đã có rule đang active (chỉ khi tạo mới)
  const conflictingRule = !initial
    ? existingRules.find(r => r.eventType === form.eventType && r.isActive === true)
    : null;

  useEffect(() => {
    if (initial) {
      setForm({
        name: (initial as any).name || "",
        eventType: initial.eventType,
        pointMultiplier: (initial as any).pointMultiplier ?? 1,
        fixedPoints: (initial as any).fixedPoints ?? 0,
        isActive: (initial as any).isActive ?? true,
        startDate: (initial as any).startDate?.slice(0, 16) || now,
        endDate: (initial as any).endDate?.slice(0, 16) || now,
      });
      setFranchiseId((initial as any).franchiseId || FRANCHISE_ID);
    } else {
      setForm({ name: "", eventType: "ORDER", pointMultiplier: 1, fixedPoints: 0, isActive: true, startDate: now, endDate: now });
      setFranchiseId(FRANCHISE_ID);
    }
  }, [initial, open]);

  if (!open) return null;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload: LoyaltyRuleRequest = needsDate
        ? form
        : { name: form.name, eventType: form.eventType, pointMultiplier: form.pointMultiplier, fixedPoints: form.fixedPoints, isActive: form.isActive };
      await onSave(payload, franchiseId);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={{ ...styles.modal, maxWidth: 520 }}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>{initial ? "Cập Nhật Rule" : "Tạo Rule Mới"}</h2>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Franchise ID</label>
          <input style={styles.input} type="number" min={1} value={franchiseId}
            onChange={e => setFranchiseId(parseInt(e.target.value))} />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Tên Rule</label>
          <input style={styles.input} value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="VD: Tích điểm mua hàng..." />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Event Type</label>
          {initial ? (
            <div style={{ ...styles.input, background: "#f1f5f9", color: "#64748b" }}>
              {initial.eventType} (không thể đổi)
            </div>
          ) : (
            <select style={styles.input} value={form.eventType}
              onChange={e => setForm(f => ({ ...f, eventType: e.target.value }))}>
              {EVENT_TYPES.map(et => (
                <option key={et} value={et}>{EVENT_TYPE_ICONS[et]} {et}</option>
              ))}
            </select>
          )}
        </div>

        {/* CẢNH BÁO: event type đang có rule active */}
        {conflictingRule && (
          <div style={{
            background: "#fff7ed", border: "1px solid #fed7aa", borderRadius: 6,
            padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#c2410c",
            display: "flex", alignItems: "flex-start", gap: 8,
          }}>
            <span style={{ fontSize: 16, lineHeight: 1.3 }}>⚠️</span>
            <div>
              <strong>Event {form.eventType} đang có rule hoạt động!</strong>
              <div style={{ marginTop: 4, color: "#9a3412" }}>
                Rule "<strong>{(conflictingRule as any).name || conflictingRule.eventType}</strong>"
                (Franchise #{conflictingRule.franchiseId}) đang active.
                Tạo thêm rule mới có thể gây xung đột.
              </div>
            </div>
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Point Multiplier</label>
            <input style={styles.input} type="number" min={0} step={0.1} value={form.pointMultiplier}
              onChange={e => setForm(f => ({ ...f, pointMultiplier: parseFloat(e.target.value) }))} />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Fixed Points</label>
            <input style={styles.input} type="number" min={0} value={form.fixedPoints}
              onChange={e => setForm(f => ({ ...f, fixedPoints: parseInt(e.target.value) }))} />
          </div>
        </div>

        {needsDate ? (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Ngày bắt đầu</label>
              <input style={styles.input} type="datetime-local" value={form.startDate}
                onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Ngày kết thúc</label>
              <input style={styles.input} type="datetime-local" value={form.endDate}
                onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
            </div>
          </div>
        ) : (
          <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 6, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#15803d" }}>
            ℹ️ Event type <strong>{form.eventType}</strong> không cần ngày bắt đầu/kết thúc
          </div>
        )}

        <div style={styles.formGroup}>
          <label style={{ ...styles.label, display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <input type="checkbox" checked={form.isActive}
              onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
              style={{ width: 16, height: 16 }} />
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

// ===================== CONFIRM MODAL =====================
function ConfirmModal({ open, message, onConfirm, onCancel }: {
  open: boolean; message: string; onConfirm: () => void; onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div style={styles.overlay}>
      <div style={{ ...styles.modal, maxWidth: 400 }}>
        <p style={{ margin: "0 0 24px", fontSize: 15, color: "#374151" }}>{message}</p>
        <div style={styles.modalFooter}>
          <button onClick={onCancel} style={styles.btnSecondary}>Hủy</button>
          <button onClick={onConfirm} style={{ ...styles.btnPrimary, background: "#ef4444" }}>Xóa</button>
        </div>
      </div>
    </div>
  );
}

// ===================== EVENT TYPE SUMMARY PILLS =====================
function EventTypeSummary({ rules }: { rules: any[] }) {
  const eventTypes = [...new Set(rules.map(r => r.eventType))];
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {eventTypes.map(et => {
        const color = EVENT_TYPE_COLORS[et] || { bg: "#f3f4f6", color: "#374151" };
        return (
          <span key={et} style={{ padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: color.bg, color: color.color }}>
            {EVENT_TYPE_ICONS[et] || "•"} {et}
          </span>
        );
      })}
    </div>
  );
}

// ===================== MAIN PAGE =====================
export default function LoyaltyPage() {
  const [activeTab, setActiveTab] = useState<Tab>("tier");

  const [tiers, setTiers] = useState<LoyaltyTierResponse[]>([]);
  const [tierLoading, setTierLoading] = useState(false);
  const [tierError, setTierError] = useState<string | null>(null);
  const [tierModal, setTierModal] = useState(false);
  const [editTier, setEditTier] = useState<LoyaltyTierResponse | null>(null);
  const [confirmTier, setConfirmTier] = useState<LoyaltyTierResponse | null>(null);

  const [rules, setRules] = useState<LoyaltyRuleResponse[]>([]);
  const [rulesLoading, setRulesLoading] = useState(false);
  const [rulesError, setRulesError] = useState<string | null>(null);
  const [ruleModal, setRuleModal] = useState(false);
  const [editRule, setEditRule] = useState<LoyaltyRuleResponse | null>(null);
  const [confirmRule, setConfirmRule] = useState<LoyaltyRuleResponse | null>(null);

  const [collapsedFranchises, setCollapsedFranchises] = useState<Record<string, boolean>>({});
  const toggleCollapse = (fid: string) =>
    setCollapsedFranchises(prev => ({ ...prev, [fid]: !prev[fid] }));

  const fetchTiers = async () => {
    setTierLoading(true); setTierError(null);
    try {
      const res = await loyaltyService.getAllTiers();
      const raw = res as any;
      setTiers(Array.isArray(raw) ? raw : (raw?.data ?? raw?.result ?? raw?.content ?? []));
    } catch (e: any) {
      setTierError(e?.message || "Lỗi khi tải danh sách Tier");
    } finally { setTierLoading(false); }
  };

  const fetchRules = async () => {
    setRulesLoading(true); setRulesError(null);
    try {
      const res = await loyaltyService.getAllRules();
      const raw = res as any;
      setRules(Array.isArray(raw) ? raw : (raw?.data ?? raw?.result ?? raw?.content ?? []));
    } catch (e: any) {
      setRulesError(e?.message || "Lỗi khi tải danh sách Rules");
    } finally { setRulesLoading(false); }
  };

  useEffect(() => { fetchTiers(); }, []);
  useEffect(() => { if (activeTab === "rules") fetchRules(); }, [activeTab]);

  const handleSaveTier = async (data: CreateLoyaltyTierRequest) => {
    if (editTier) { await loyaltyService.updateTier(FRANCHISE_ID, editTier.name, data); }
    else { await loyaltyService.createTier(data); }
    await fetchTiers();
  };

  const handleDeleteTier = async () => {
    if (!confirmTier) return;
    await loyaltyService.deleteTier(FRANCHISE_ID, confirmTier.name);
    setConfirmTier(null); await fetchTiers();
  };

  const handleSaveRule = async (data: LoyaltyRuleRequest, franchiseId: number) => {
    if (editRule) { await loyaltyService.updateRule(franchiseId, editRule.eventType, data); }
    else { await loyaltyService.createRule(franchiseId, data); }
    await fetchRules();
  };

  const handleDeleteRule = async () => {
    if (!confirmRule) return;
    await loyaltyService.deleteRule(FRANCHISE_ID, (confirmRule as any).eventType);
    setConfirmRule(null); await fetchRules();
  };

  const rulesByFranchise = rules.reduce((groups: Record<string, any[]>, rule: any) => {
    const fid = String(rule.franchiseId ?? FRANCHISE_ID);
    if (!groups[fid]) groups[fid] = [];
    groups[fid].push(rule);
    return groups;
  }, {});

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Quản Lý Reward</h1>
          <p style={styles.subtitle}>Quản lý cấp bậc thành viên và quy tắc tích điểm</p>
        </div>
        <button style={styles.btnPrimary} onClick={() => {
          if (activeTab === "tier") { setEditTier(null); setTierModal(true); }
          else { setEditRule(null); setRuleModal(true); }
        }}>
          + Tạo {activeTab === "tier" ? "Tier" : "Rule"} Mới
        </button>
      </div>

      <div style={styles.tabs}>
        <button style={{ ...styles.tab, ...(activeTab === "tier" ? styles.tabActive : {}) }} onClick={() => setActiveTab("tier")}>
          🏅 Loyalty Tier
        </button>
        <button style={{ ...styles.tab, ...(activeTab === "rules" ? styles.tabActive : {}) }} onClick={() => setActiveTab("rules")}>
          ⚡ Loyalty Rules
        </button>
      </div>

      {activeTab === "tier" && (
        <div>
          {tierError && <div style={styles.errorBox}>{tierError}</div>}
          {tierLoading ? <div style={styles.empty}>Đang tải...</div> : tiers.length === 0 ? (
            <div style={styles.empty}><span style={{ fontSize: 48 }}>🏅</span><p>Chưa có tier nào</p></div>
          ) : (
            <div>
              {Object.entries(tiers.reduce((groups: Record<number, typeof tiers>, tier) => {
                const fid = tier.franchiseId;
                if (!groups[fid]) groups[fid] = [];
                groups[fid].push(tier);
                return groups;
              }, {})).map(([franchiseId, franchiseTiers]) => (
                <div key={franchiseId} style={styles.franchiseSection}>
                  <div style={styles.franchiseHeader}>
                    <span style={styles.franchiseIcon}>🏪</span>
                    <h3 style={styles.franchiseTitle}>Franchise #{franchiseId}</h3>
                    <span style={styles.franchiseCount}>{franchiseTiers.length} tier</span>
                  </div>
                  <div style={styles.cardGrid}>
                    {franchiseTiers.map(tier => {
                      const color = TIER_COLORS[tier.name] || TIER_COLORS.BRONZE;
                      const minPoints =
                        typeof tier.minPoints === "number" && Number.isFinite(tier.minPoints)
                          ? tier.minPoints
                          : TIER_POINTS[tier.name] ?? 0;
                      return (
                        <div key={tier.id} style={{ ...styles.card, borderTop: `4px solid ${color.border}`, background: color.bg }}>
                          <div style={styles.cardHeader}>
                            <span style={{ ...styles.badge, background: color.badge, color: "#fff" }}>{tier.name}</span>
                            <div style={styles.cardActions}>
                              <button style={styles.btnEdit} onClick={() => { setEditTier(tier); setTierModal(true); }}>Sửa</button>
                              <button style={styles.btnDelete} onClick={() => setConfirmTier(tier)}>Xóa</button>
                            </div>
                          </div>
                          <div style={styles.cardBody}>
                            <div style={styles.statRow}>
                              <span style={styles.statLabel}>Min Points</span>
                              <span style={{ ...styles.statValue, color: color.badge }}>{minPoints.toLocaleString()} pts</span>
                            </div>
                            <div style={styles.statRow}>
                              <span style={styles.statLabel}>Multiplier</span>
                              <span style={styles.statValue}>x{tier.tierMultiplier}</span>
                            </div>
                            <div style={{ marginTop: 12 }}>
                              <span style={styles.statLabel}>Quyền lợi</span>
                              <p style={styles.benefitText}>{tier.benefits || "—"}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "rules" && (
        <div>
          {rulesError && <div style={styles.errorBox}>{rulesError}</div>}
          {rulesLoading ? <div style={styles.empty}>Đang tải...</div> : rules.length === 0 ? (
            <div style={styles.empty}><span style={{ fontSize: 48 }}>⚡</span><p>Chưa có rule nào</p></div>
          ) : (
            <div>
              {Object.entries(rulesByFranchise).map(([franchiseId, franchiseRules]) => {
                const isCollapsed = collapsedFranchises[franchiseId];
                return (
                  <div key={franchiseId} style={styles.franchiseSection}>
                    <div style={{ ...styles.franchiseHeader, cursor: "pointer", userSelect: "none" }}
                      onClick={() => toggleCollapse(franchiseId)}>
                      <span style={styles.franchiseIcon}>🏪</span>
                      <h3 style={styles.franchiseTitle}>Franchise #{franchiseId}</h3>
                      <EventTypeSummary rules={franchiseRules} />
                      <span style={styles.franchiseCount}>{franchiseRules.length} rule</span>
                      <span style={{ marginLeft: 8, fontSize: 14, color: "#6b7280" }}>{isCollapsed ? "▶" : "▼"}</span>
                    </div>
                    {!isCollapsed && (
                      <table style={styles.table}>
                        <thead>
                          <tr>
                            <th style={styles.th}>Tên Rule</th>
                            <th style={styles.th}>Event Type</th>
                            <th style={styles.th}>Multiplier</th>
                            <th style={styles.th}>Fixed Points</th>
                            <th style={styles.th}>Trạng thái</th>
                            <th style={styles.th}>Thời gian</th>
                            <th style={styles.th}>Thao tác</th>
                          </tr>
                        </thead>
                        <tbody>
                          {franchiseRules.map((rule: any) => {
                            const etColor = EVENT_TYPE_COLORS[rule.eventType] || { bg: "#f3f4f6", color: "#374151" };
                            return (
                              <tr key={rule.id} style={styles.tr}>
                                <td style={{ ...styles.td, fontWeight: 600 }}>{rule.name || "—"}</td>
                                <td style={styles.td}>
                                  <span style={{ ...styles.eventBadge, background: etColor.bg, color: etColor.color }}>
                                    {EVENT_TYPE_ICONS[rule.eventType] || ""} {rule.eventType}
                                  </span>
                                </td>
                                <td style={{ ...styles.td, color: "#b45309", fontWeight: 600 }}>x{rule.pointMultiplier ?? "—"}</td>
                                <td style={{ ...styles.td, color: "#b45309", fontWeight: 600 }}>{rule.fixedPoints ?? 0} pts</td>
                                <td style={styles.td}>
                                  <span style={{
                                    padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                                    background: rule.isActive ? "#dcfce7" : "#f3f4f6",
                                    color: rule.isActive ? "#16a34a" : "#6b7280",
                                  }}>
                                    {rule.isActive ? "Hoạt động" : "Tắt"}
                                  </span>
                                </td>
                                <td style={{ ...styles.td, fontSize: 12, color: "#6b7280" }}>
                                  {rule.startDate ? new Date(rule.startDate).toLocaleDateString("vi-VN") : "—"}
                                  {" → "}
                                  {rule.endDate ? new Date(rule.endDate).toLocaleDateString("vi-VN") : "—"}
                                </td>
                                <td style={styles.td}>
                                  <button style={styles.btnEdit} onClick={() => { setEditRule(rule); setRuleModal(true); }}>Sửa</button>
                                  <button style={{ ...styles.btnDelete, marginLeft: 8 }} onClick={() => setConfirmRule(rule)}>Xóa</button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <TierModal open={tierModal} onClose={() => { setTierModal(false); setEditTier(null); }}
        onSave={handleSaveTier} initial={editTier} />
      <RuleModal open={ruleModal} onClose={() => { setRuleModal(false); setEditRule(null); }}
        onSave={handleSaveRule} initial={editRule} existingRules={rules} />
      <ConfirmModal open={!!confirmTier} message={`Bạn có chắc muốn xóa tier ${confirmTier?.name}?`}
        onConfirm={handleDeleteTier} onCancel={() => setConfirmTier(null)} />
      <ConfirmModal open={!!confirmRule} message={`Bạn có chắc muốn xóa rule "${(confirmRule as any)?.eventType}"?`}
        onConfirm={handleDeleteRule} onCancel={() => setConfirmRule(null)} />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { padding: "32px 40px", background: "#f5f5f5", minHeight: "100vh" },
  header: { background: "#fff", borderRadius: 8, padding: "24px 28px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" },
  title: { margin: 0, fontSize: 26, fontWeight: 700, color: "#1a1a1a" },
  subtitle: { margin: "4px 0 0", fontSize: 14, color: "#6b7280" },
  tabs: { display: "flex", gap: 4, marginBottom: 20, background: "#fff", padding: 6, borderRadius: 8, boxShadow: "0 1px 3px rgba(0,0,0,0.06)", width: "fit-content" },
  tab: { padding: "8px 20px", border: "none", borderRadius: 6, cursor: "pointer", fontSize: 14, fontWeight: 500, background: "transparent", color: "#6b7280", transition: "all 0.2s" },
  tabActive: { background: "#7c3d12", color: "#fff" },
  errorBox: { background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 6, padding: "12px 16px", color: "#b91c1c", marginBottom: 16, fontSize: 14 },
  empty: { textAlign: "center", padding: "80px 0", color: "#9ca3af", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 },
  cardGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 },
  franchiseSection: { marginBottom: 32 },
  franchiseHeader: { display: "flex", alignItems: "center", gap: 10, marginBottom: 16, paddingBottom: 12, borderBottom: "2px solid #e5e7eb" },
  franchiseIcon: { fontSize: 22 },
  franchiseTitle: { margin: 0, fontSize: 17, fontWeight: 700, color: "#1a1a1a", flex: 1 },
  franchiseCount: { background: "#7c3d12", color: "#fff", borderRadius: 20, padding: "2px 12px", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" as const },
  card: { background: "#fff", borderRadius: 10, padding: 20, boxShadow: "0 1px 4px rgba(0,0,0,0.07)" },
  cardHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  cardBody: {},
  cardActions: { display: "flex", gap: 8 },
  badge: { padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700, letterSpacing: 1 },
  statRow: { display: "flex", justifyContent: "space-between", marginBottom: 8 },
  statLabel: { fontSize: 13, color: "#6b7280" },
  statValue: { fontSize: 14, fontWeight: 600, color: "#1a1a1a" },
  benefitText: { fontSize: 13, color: "#374151", margin: "4px 0 0" },
  table: { width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: 8, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" },
  th: { background: "#f9fafb", padding: "12px 16px", textAlign: "left", fontSize: 13, fontWeight: 600, color: "#374151", borderBottom: "1px solid #e5e7eb" },
  tr: { borderBottom: "1px solid #f3f4f6" },
  td: { padding: "14px 16px", fontSize: 14, color: "#374151", verticalAlign: "middle" },
  eventBadge: { padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#fff", borderRadius: 12, padding: 28, width: "100%", maxWidth: 480, boxShadow: "0 20px 60px rgba(0,0,0,0.15)" },
  modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 },
  modalTitle: { margin: 0, fontSize: 18, fontWeight: 700 },
  closeBtn: { background: "none", border: "none", fontSize: 18, cursor: "pointer", color: "#6b7280" },
  modalFooter: { display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 24 },
  formGroup: { marginBottom: 16 },
  label: { display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 },
  input: { width: "100%", padding: "9px 12px", borderRadius: 6, fontSize: 14, border: "1px solid #d1d5db", outline: "none", boxSizing: "border-box", fontFamily: "inherit" },
  btnPrimary: { background: "#2563eb", color: "#fff", border: "none", borderRadius: 6, padding: "10px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer" },
  btnSecondary: { background: "#f3f4f6", color: "#374151", border: "none", borderRadius: 6, padding: "10px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer" },
  btnEdit: { background: "#eff6ff", color: "#2563eb", border: "none", borderRadius: 5, padding: "5px 12px", fontSize: 13, fontWeight: 600, cursor: "pointer" },
  btnDelete: { background: "#fef2f2", color: "#ef4444", border: "none", borderRadius: 5, padding: "5px 12px", fontSize: 13, fontWeight: 600, cursor: "pointer" },
};

