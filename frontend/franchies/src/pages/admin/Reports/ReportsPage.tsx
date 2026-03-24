import { useEffect, useMemo, useState } from "react";
import api from "../../../api/axios";
import { COUPON_BASE_URL } from "../../../constants/apiEndPoint";
import loyaltyService from "../../../services/loyaltyService";
import promotionService from "../../../services/PromotionService";
import { getRewards } from "../../../services/rewardService";

const unwrapArray = <T,>(raw: unknown): T[] => {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === "object") {
    const value =
      (raw as { data?: unknown; payload?: unknown; result?: unknown }).data
      ?? (raw as { data?: unknown; payload?: unknown; result?: unknown }).payload
      ?? (raw as { data?: unknown; payload?: unknown; result?: unknown }).result;
    if (Array.isArray(value)) return value as T[];
  }
  return [];
};

const ReportsPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [promotions, setPromotions] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [tiers, setTiers] = useState<any[]>([]);
  const [rules, setRules] = useState<any[]>([]);
  const [rewards, setRewardsData] = useState<any[]>([]);
  const [promotionDashboard, setPromotionDashboard] = useState<Record<string, any>>({});

  useEffect(() => {
    const fetchReportData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [promotionList, dashboard, couponRes, tierList, ruleList, rewardRes] =
          await Promise.all([
            promotionService.getAllPromotions(),
            promotionService.getPromotionDashboard().catch(() => ({})),
            api.get(COUPON_BASE_URL).catch(() => ({ data: [] })),
            loyaltyService.getAllTiers().catch(() => []),
            loyaltyService.getAllRules().catch(() => []),
            getRewards().catch(() => []),
          ]);

        setPromotions(Array.isArray(promotionList) ? promotionList : []);
        setPromotionDashboard(dashboard ?? {});
        setCoupons(unwrapArray<any>((couponRes as { data?: unknown })?.data));
        setTiers(Array.isArray(tierList) ? tierList : []);
        setRules(Array.isArray(ruleList) ? ruleList : []);
        setRewardsData(unwrapArray<any>(rewardRes));
      } catch (err: any) {
        setError(err?.response?.data?.message || err?.message || "Khong the tai report data.");
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, []);

  const summary = useMemo(() => {
    const activePromotions = promotions.filter((p) => p.status === "ACTIVE").length;
    const publicCoupons = coupons.filter((c) => c.isPublic).length;
    const usedCoupons = coupons.reduce((acc, c) => acc + Number(c.usedCount || 0), 0);
    const activeRewards = rewards.filter((r) => r.active).length;

    return {
      totalPromotions: promotionDashboard.totalPromotions ?? promotions.length,
      activePromotions: promotionDashboard.activePromotions ?? activePromotions,
      totalCoupons: coupons.length,
      publicCoupons,
      usedCoupons,
      totalTiers: tiers.length,
      totalRules: rules.length,
      totalRewards: rewards.length,
      activeRewards,
    };
  }, [promotions, coupons, tiers, rules, rewards, promotionDashboard]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Admin Reports</h1>
        <p className="mt-1 text-sm text-gray-600">
          Tong hop so lieu Coupons, Promotions, Loyalty, Rewards tu cac service engagement.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-gray-100 bg-white p-10 text-center text-gray-500">
          Dang tai du lieu report...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase text-gray-500">Promotions</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{summary.totalPromotions}</p>
              <p className="mt-1 text-sm text-gray-600">Active: {summary.activePromotions}</p>
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase text-gray-500">Coupons</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{summary.totalCoupons}</p>
              <p className="mt-1 text-sm text-gray-600">
                Public: {summary.publicCoupons} | Used: {summary.usedCoupons}
              </p>
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase text-gray-500">Loyalty</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{summary.totalTiers}</p>
              <p className="mt-1 text-sm text-gray-600">Rules: {summary.totalRules}</p>
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase text-gray-500">Rewards</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{summary.totalRewards}</p>
              <p className="mt-1 text-sm text-gray-600">Active: {summary.activeRewards}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold text-gray-900">Top Promotions</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="text-left text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-3 py-2">ID</th>
                      <th className="px-3 py-2">Name</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Franchise</th>
                    </tr>
                  </thead>
                  <tbody>
                    {promotions.slice(0, 8).map((p) => (
                      <tr key={p.id} className="border-t border-gray-100">
                        <td className="px-3 py-2">#{p.id}</td>
                        <td className="px-3 py-2">{p.name}</td>
                        <td className="px-3 py-2">{p.status}</td>
                        <td className="px-3 py-2">#{p.franchiseId}</td>
                      </tr>
                    ))}
                    {promotions.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-3 py-4 text-center text-gray-500">
                          Khong co du lieu promotion.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold text-gray-900">Coupon Usage</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="text-left text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-3 py-2">Code</th>
                      <th className="px-3 py-2">Discount</th>
                      <th className="px-3 py-2">Used/Limit</th>
                      <th className="px-3 py-2">Visibility</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coupons.slice(0, 8).map((c) => (
                      <tr key={c.id} className="border-t border-gray-100">
                        <td className="px-3 py-2">{c.code}</td>
                        <td className="px-3 py-2">
                          {c.discountType === "percentage" ? `${c.discountValue}%` : c.discountValue}
                        </td>
                        <td className="px-3 py-2">{c.usedCount || 0}/{c.usageLimit || 0}</td>
                        <td className="px-3 py-2">{c.isPublic ? "Public" : "Private"}</td>
                      </tr>
                    ))}
                    {coupons.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-3 py-4 text-center text-gray-500">
                          Khong co du lieu coupon.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ReportsPage;
