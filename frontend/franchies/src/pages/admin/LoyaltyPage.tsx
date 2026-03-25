import { useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import loyaltyService from "../../services/loyaltyService";
import type {
  CreateLoyaltyTierRequest,
  LoyaltyRuleRequest,
  LoyaltyRuleResponse,
  LoyaltyTierResponse,
} from "../../types/Loyalty";
import ConfirmModal from "../../components/admin/loyalty/ConfirmModal";
import RuleModal from "../../components/admin/loyalty/RuleModal";
import RuleTab from "../../components/admin/loyalty/RuleTab";
import TierModal from "../../components/admin/loyalty/TierModal";
import TierTab from "../../components/admin/loyalty/TierTab";
import { FRANCHISE_ID } from "../../components/admin/loyalty/constants";
import { loyaltyStyles as styles } from "../../components/admin/loyalty/styles";

type Tab = "tier" | "rules";

export default function LoyaltyPage() {
  const [activeTab, setActiveTab] = useState<Tab>("tier");
  const [searchTerm, setSearchTerm] = useState("");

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

  const fetchTiers = async () => {
    setTierLoading(true);
    setTierError(null);
    try {
      const response = await loyaltyService.getAllTiers();
      setTiers(Array.isArray(response) ? response : []);
    } catch (error: any) {
      setTierError(error?.message || "Loi khi tai danh sach Tier");
    } finally {
      setTierLoading(false);
    }
  };

  const fetchRules = async () => {
    setRulesLoading(true);
    setRulesError(null);
    try {
      const response = await loyaltyService.getAllRules();
      setRules(Array.isArray(response) ? response : []);
    } catch (error: any) {
      setRulesError(error?.message || "Loi khi tai danh sach Rules");
    } finally {
      setRulesLoading(false);
    }
  };

  useEffect(() => {
    fetchTiers();
  }, []);

  useEffect(() => {
    if (activeTab === "rules") {
      fetchRules();
    }
  }, [activeTab]);

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredTiers = useMemo(() => {
    if (!normalizedSearch) return tiers;
    return tiers.filter((tier) => {
      const searchable = `${tier.name} ${tier.benefits ?? ""} ${tier.franchiseId}`.toLowerCase();
      return searchable.includes(normalizedSearch);
    });
  }, [tiers, normalizedSearch]);

  const filteredRules = useMemo(() => {
    if (!normalizedSearch) return rules;
    return rules.filter((rule) => {
      const searchable = `${rule.name ?? ""} ${rule.eventType} ${rule.franchiseId}`.toLowerCase();
      return searchable.includes(normalizedSearch);
    });
  }, [rules, normalizedSearch]);

  const handleSaveTier = async (data: CreateLoyaltyTierRequest) => {
    if (editTier) {
      await loyaltyService.updateTier(FRANCHISE_ID, editTier.name, data);
    } else {
      await loyaltyService.createTier(data);
    }
    await fetchTiers();
  };

  const handleDeleteTier = async () => {
    if (!confirmTier) return;
    await loyaltyService.deleteTier(FRANCHISE_ID, confirmTier.name);
    setConfirmTier(null);
    await fetchTiers();
  };

  const handleSaveRule = async (data: LoyaltyRuleRequest, franchiseId: string) => {
    if (editRule) {
      await loyaltyService.updateRule(franchiseId, editRule.eventType, data);
    } else {
      await loyaltyService.createRule(franchiseId, data);
    }
    await fetchRules();
  };

  const handleDeleteRule = async () => {
    if (!confirmRule) return;
    await loyaltyService.deleteRule(FRANCHISE_ID, confirmRule.eventType);
    setConfirmRule(null);
    await fetchRules();
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Quản Lý Loyalty</h1>
          <p style={styles.subtitle}>Quản lý cấp bậc thành viên và quy tắc tích điểm</p>
        </div>

        <button
          style={styles.primaryActionBtn}
          onClick={() => {
            if (activeTab === "tier") {
              setEditTier(null);
              setTierModal(true);
            } else {
              setEditRule(null);
              setRuleModal(true);
            }
          }}
        >
          <Plus size={16} />
          Tạo {activeTab === "tier" ? "Tier" : "Rule"} Mới
        </button>
      </div>

      <div style={styles.tabs}>
        <button
          style={{ ...styles.tab, ...(activeTab === "tier" ? styles.tabActive : {}) }}
          onClick={() => setActiveTab("tier")}
        >
          Loyalty Tier
        </button>
        <button
          style={{ ...styles.tab, ...(activeTab === "rules" ? styles.tabActive : {}) }}
          onClick={() => setActiveTab("rules")}
        >
          Loyalty Rules
        </button>
      </div>

      <div style={styles.searchWrap}>
        <Search size={16} style={styles.searchIcon} />
        <input
          style={styles.searchInput}
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder={activeTab === "tier" ? "Tìm kiếm tier hoặc cửa hàng..." : "Tìm kiếm rule hoặc cửa hàng..."}
        />
      </div>

      {activeTab === "tier" ? (
        <TierTab
          tiers={filteredTiers}
          loading={tierLoading}
          error={tierError}
          onEdit={(tier) => {
            setEditTier(tier);
            setTierModal(true);
          }}
          onDelete={(tier) => setConfirmTier(tier)}
        />
      ) : (
        <RuleTab
          rules={filteredRules}
          loading={rulesLoading}
          error={rulesError}
          onEdit={(rule) => {
            setEditRule(rule);
            setRuleModal(true);
          }}
          onDelete={(rule) => setConfirmRule(rule)}
        />
      )}

      <TierModal
        open={tierModal}
        onClose={() => {
          setTierModal(false);
          setEditTier(null);
        }}
        onSave={handleSaveTier}
        initial={editTier}
      />

      <RuleModal
        open={ruleModal}
        onClose={() => {
          setRuleModal(false);
          setEditRule(null);
        }}
        onSave={handleSaveRule}
        initial={editRule}
        existingRules={rules}
      />

      <ConfirmModal
        open={Boolean(confirmTier)}
        message={`Ban co chac muon xoa tier ${confirmTier?.name}?`}
        onConfirm={handleDeleteTier}
        onCancel={() => setConfirmTier(null)}
      />

      <ConfirmModal
        open={Boolean(confirmRule)}
        message={`Ban co chac muon xoa rule \"${confirmRule?.eventType}\"?`}
        onConfirm={handleDeleteRule}
        onCancel={() => setConfirmRule(null)}
      />
    </div>
  );
}
