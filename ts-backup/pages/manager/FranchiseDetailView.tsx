import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import {
  ArrowLeft, Building2, MapPin, Globe, Clock, FileText,
  Settings, Users, ClipboardCheck, ChevronRight,
} from 'lucide-react';

// ── Types & Mock Data ─────────────────────────────────────────────────────────
type FranchiseStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING' | 'INACTIVE';

interface FranchiseInfo {
  franchiseId: string; franchiseCode: string; franchiseName: string;
  region: string; timezone: string; address: string;
  status: FranchiseStatus; onboardingStatus: string;
  createdAt: string; updatedAt: string;
  owner: { name: string; email: string; phone: string; assignedSince: string };
  featureFlags: { loyaltyEnabled: boolean; onlineOrderEnabled: boolean; deliveryEnabled: boolean };
}

const MOCK_FRANCHISES: Record<string, FranchiseInfo> = {
  'fr-001': {
    franchiseId: 'fr-001', franchiseCode: 'CC-HN-001', franchiseName: 'Capital Coffee Hoàn Kiếm',
    region: 'North', timezone: 'Asia/Ho_Chi_Minh', address: '12 Lý Thái Tổ, Hoàn Kiếm, Hà Nội',
    status: 'ACTIVE', onboardingStatus: 'COMPLETE', createdAt: '2025-01-10', updatedAt: '2026-02-28',
    owner: { name: 'Nguyễn Văn An', email: 'an.nguyen@capitalcoffee.com', phone: '+84 912 345 678', assignedSince: '2025-01-10' },
    featureFlags: { loyaltyEnabled: true, onlineOrderEnabled: true, deliveryEnabled: false },
  },
  'fr-004': {
    franchiseId: 'fr-004', franchiseCode: 'CC-HCM-002', franchiseName: 'Capital Coffee District 7',
    region: 'South', timezone: 'Asia/Ho_Chi_Minh', address: '200 Nguyễn Văn Linh, Q7, TP. Hồ Chí Minh',
    status: 'ACTIVE', onboardingStatus: 'COMPLETE', createdAt: '2025-05-10', updatedAt: '2026-02-20',
    owner: { name: 'Trần Thị Bình', email: 'binh.tran@capitalcoffee.com', phone: '+84 908 765 432', assignedSince: '2025-05-10' },
    featureFlags: { loyaltyEnabled: true, onlineOrderEnabled: true, deliveryEnabled: true },
  },
};

const DEFAULT_FRANCHISE: FranchiseInfo = {
  franchiseId: 'fr-001', franchiseCode: 'CC-HN-001', franchiseName: 'Capital Coffee Hoàn Kiếm',
  region: 'North', timezone: 'Asia/Ho_Chi_Minh', address: '12 Lý Thái Tổ, Hoàn Kiếm, Hà Nội',
  status: 'ACTIVE', onboardingStatus: 'COMPLETE', createdAt: '2025-01-10', updatedAt: '2026-02-28',
  owner: { name: 'Nguyễn Văn An', email: 'an.nguyen@capitalcoffee.com', phone: '+84 912 345 678', assignedSince: '2025-01-10' },
  featureFlags: { loyaltyEnabled: true, onlineOrderEnabled: true, deliveryEnabled: false },
};

const STATUS_CFG: Record<FranchiseStatus, { label: string; cls: string }> = {
  ACTIVE:    { label: 'Active',    cls: 'bg-green-100 text-green-700 border-green-200' },
  SUSPENDED: { label: 'Suspended', cls: 'bg-red-100 text-red-700 border-red-200' },
  PENDING:   { label: 'Pending',   cls: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  INACTIVE:  { label: 'Inactive',  cls: 'bg-gray-100 text-gray-600 border-gray-200' },
};

type TabKey = 'overview' | 'ownership' | 'configuration';

export function FranchiseDetailView() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id') ?? 'fr-001';
  const franchise = MOCK_FRANCHISES[id] ?? DEFAULT_FRANCHISE;
  const sc = STATUS_CFG[franchise.status];
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  const TABS: { key: TabKey; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'ownership', label: 'Ownership' },
    { key: 'configuration', label: 'Configuration' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/manager/franchises')} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{franchise.franchiseName}</h1>
              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${sc.cls}`}>{sc.label}</span>
            </div>
            <p className="text-gray-500 text-sm mt-1">{franchise.franchiseCode} · {franchise.region} · Read-only view</p>
          </div>
        </div>
        <div className="px-3 py-1.5 bg-gray-100 text-gray-500 text-xs rounded-lg font-medium">Manager View</div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {TABS.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`px-5 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${activeTab === tab.key ? 'border-amber-600 text-amber-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Identity */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-amber-600" /> Franchise Identity
              </h2>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Franchise ID', value: franchise.franchiseId },
                  { label: 'Franchise Code', value: franchise.franchiseCode },
                  { label: 'Region', value: franchise.region },
                  { label: 'Timezone', value: franchise.timezone },
                  { label: 'Onboarding Status', value: franchise.onboardingStatus },
                  { label: 'Status', value: <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${sc.cls}`}>{sc.label}</span> },
                ].map(item => (
                  <div key={item.label} className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 mb-0.5">{item.label}</p>
                    <p className="text-sm font-medium text-gray-900">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
            {/* Address */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-600" /> Address
              </h2>
              <p className="text-gray-700">{franchise.address}</p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Feature flags */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">Feature Flags</h2>
              {[
                { key: 'loyaltyEnabled', label: 'Loyalty Program' },
                { key: 'onlineOrderEnabled', label: 'Online Orders' },
                { key: 'deliveryEnabled', label: 'Delivery' },
              ].map(flag => {
                const enabled = franchise.featureFlags[flag.key as keyof typeof franchise.featureFlags];
                return (
                  <div key={flag.key} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <span className="text-sm text-gray-700">{flag.label}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{enabled ? 'ON' : 'OFF'}</span>
                  </div>
                );
              })}
            </div>
            {/* Timestamps */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
              <h2 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2"><Clock className="w-4 h-4 text-amber-500" />Timestamps</h2>
              {[
                { label: 'Created At', value: franchise.createdAt },
                { label: 'Last Updated', value: franchise.updatedAt },
              ].map(item => (
                <div key={item.label} className="flex justify-between py-1.5 border-b border-gray-50 last:border-0">
                  <span className="text-xs text-gray-500">{item.label}</span>
                  <span className="text-xs font-medium text-gray-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Ownership */}
      {activeTab === 'ownership' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
            <Users className="w-4 h-4 text-amber-600" /> Current Owner
          </h2>
          <div className="p-5 bg-amber-50 rounded-xl border border-amber-100">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-amber-600 flex items-center justify-center text-white font-bold text-xl">
                {franchise.owner.name[0]}
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-lg">{franchise.owner.name}</p>
                <p className="text-gray-500 text-sm">{franchise.owner.email}</p>
                <p className="text-gray-500 text-sm">{franchise.owner.phone}</p>
                <p className="text-xs text-amber-700 mt-2">Owner since {franchise.owner.assignedSince}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Configuration */}
      {activeTab === 'configuration' && (
        <div className="space-y-4">
          <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-700">
            Configuration details are managed by the Franchise Manager. Navigate to the dedicated config pages for updates.
          </div>
          {[
            { icon: Clock, label: 'Opening Hours', desc: 'Store schedule – Mon to Sun', path: '/manager/opening-hours', configured: true },
            { icon: ClipboardCheck, label: 'Menu Profile', desc: 'Standard Menu v3.2 (2026)', path: '/manager/franchise-config', configured: true },
            { icon: Settings, label: 'Warehouse Mapping', desc: 'Hanoi Central Warehouse', path: '/manager/franchise-config', configured: true },
            { icon: FileText, label: 'Supplier List', desc: '3 approved suppliers', path: '/manager/supplier-request', configured: true },
          ].map(item => (
            <button key={item.label} onClick={() => navigate(item.path)}
              className="w-full flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200 hover:border-amber-300 hover:bg-amber-50 transition-colors text-left">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                  <item.icon className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{item.label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700 font-medium">Configured</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
