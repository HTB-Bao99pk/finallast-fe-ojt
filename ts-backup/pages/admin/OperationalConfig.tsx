import { useState } from 'react';
import { CheckCircle, XCircle, Save, X, ChevronDown } from 'lucide-react';

// ── Shared Mock Data ──────────────────────────────────────────────────────────
const FRANCHISES = [
  { id: 'fr-001', code: 'CC-HN-001', name: 'Capital Coffee Hoàn Kiếm' },
  { id: 'fr-002', code: 'CC-HN-002', name: 'Capital Coffee Đống Đa' },
  { id: 'fr-003', code: 'CC-HCM-001', name: 'Capital Coffee District 1' },
  { id: 'fr-004', code: 'CC-HCM-002', name: 'Capital Coffee District 7' },
  { id: 'fr-007', code: 'CC-HP-001', name: 'Capital Coffee Hải Phòng' },
  { id: 'fr-008', code: 'CC-BD-001', name: 'Capital Coffee Bình Dương' },
];

const MENU_PROFILES = [
  { id: 'mp-001', label: 'Standard Menu v3.2 (2026)' },
  { id: 'mp-002', label: 'Premium Menu v2.0' },
  { id: 'mp-003', label: 'Seasonal Menu — Spring 2026' },
  { id: 'mp-004', label: 'Compact Menu (Low-volume stores)' },
];

const WAREHOUSES = [
  { id: 'wh-001', label: 'HN Central Warehouse' },
  { id: 'wh-002', label: 'HCM South Warehouse' },
  { id: 'wh-003', label: 'Da Nang Central Depot' },
];

interface Supplier {
  id: string; name: string; category: string; status: 'APPROVED' | 'PENDING' | 'REJECTED';
}
const SUPPLIERS: Supplier[] = [
  { id: 'sp-001', name: 'FreshBean Co. Ltd.', category: 'Coffee Beans', status: 'APPROVED' },
  { id: 'sp-002', name: 'Dairy Fresh Vietnam', category: 'Dairy', status: 'APPROVED' },
  { id: 'sp-003', name: 'Sweet Syrups JSC', category: 'Syrups & Flavours', status: 'PENDING' },
  { id: 'sp-004', name: 'CupPack Industries', category: 'Packaging', status: 'APPROVED' },
  { id: 'sp-005', name: 'CleanBrew Equipment', category: 'Equipment', status: 'PENDING' },
  { id: 'sp-006', name: 'IceBlock Vietnam', category: 'Ice & Disposables', status: 'REJECTED' },
];

// Current assignments mock (franchiseId → values)
const CURRENT_MENU: Record<string, string> = { 'fr-001': 'mp-001', 'fr-002': 'mp-001', 'fr-004': 'mp-002' };
const CURRENT_WH: Record<string, string> = { 'fr-001': 'wh-001', 'fr-002': 'wh-001', 'fr-004': 'wh-002' };
const APPROVED_SUPPLIERS: Record<string, string[]> = {
  'fr-001': ['sp-001', 'sp-002', 'sp-004'],
  'fr-004': ['sp-001', 'sp-002'],
};

// ── Toast helper ──────────────────────────────────────────────────────────────
function Toast({ msg, onClose }: { msg: string; onClose: () => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-xl animate-in slide-in-from-bottom-4">
      <CheckCircle className="w-4 h-4 text-green-400" />
      <span className="text-sm">{msg}</span>
      <button onClick={onClose}><X className="w-4 h-4 opacity-60 hover:opacity-100" /></button>
    </div>
  );
}

// ── Tab: Assign Menu Profile (S25) ────────────────────────────────────────────
function MenuProfileTab() {
  const [franchiseId, setFranchiseId] = useState('');
  const [profileId, setProfileId] = useState('');
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState('');

  const currentProfile = franchiseId ? MENU_PROFILES.find(m => m.id === CURRENT_MENU[franchiseId]) : null;

  const handleSave = () => {
    setSaved(true);
    if (franchiseId && profileId) {
      const franchise = FRANCHISES.find(f => f.id === franchiseId);
      const profile = MENU_PROFILES.find(m => m.id === profileId);
      setToast(`Menu profile "${profile?.label}" assigned to ${franchise?.code}`);
      setTimeout(() => setToast(''), 4000);
    }
  };

  const hasErrors = saved && (!franchiseId || !profileId);

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-700">
        <strong>S25 – Assign Menu Profile:</strong> Select a franchise and assign a menu profile that defines available products and pricing.
      </div>

      {/* Assignment Form */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-xl">
        <h3 className="font-semibold text-gray-900 mb-4">New Assignment</h3>
        <div className="space-y-4">
          <div>
            <label htmlFor="mp-franchise" className="block text-sm font-medium text-gray-700 mb-1">Franchise <span className="text-red-500">*</span></label>
            <div className="relative">
              <select id="mp-franchise" value={franchiseId} onChange={e => { setFranchiseId(e.target.value); setProfileId(''); setSaved(false); }}
                className={`w-full appearance-none px-4 py-2.5 pr-10 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white ${saved && !franchiseId ? 'border-red-400' : 'border-gray-200'}`}>
                <option value="">Select a franchise...</option>
                {FRANCHISES.map(f => <option key={f.id} value={f.id}>{f.code} — {f.name}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
            {saved && !franchiseId && <p className="text-xs text-red-600 mt-1">Please select a franchise</p>}
          </div>

          {/* Current assignment info */}
          {franchiseId && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500 mb-1">Current Assignment</p>
              {currentProfile
                ? <p className="text-sm font-medium text-gray-900">{currentProfile.label}</p>
                : <p className="text-sm text-gray-400 italic">No menu profile assigned</p>}
            </div>
          )}

          <div>
            <label htmlFor="mp-profile" className="block text-sm font-medium text-gray-700 mb-1">Menu Profile <span className="text-red-500">*</span></label>
            <div className="relative">
              <select id="mp-profile" value={profileId} onChange={e => setProfileId(e.target.value)}
                className={`w-full appearance-none px-4 py-2.5 pr-10 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white ${saved && !profileId ? 'border-red-400' : 'border-gray-200'}`}>
                <option value="">Select a menu profile...</option>
                {MENU_PROFILES.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
            {saved && !profileId && <p className="text-xs text-red-600 mt-1">Please select a menu profile</p>}
          </div>

          <button onClick={handleSave}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${hasErrors ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-amber-600 hover:bg-amber-700 text-white'}`}>
            <Save className="w-4 h-4" /> Save Assignment
          </button>
        </div>
      </div>

      {/* Summary Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Current Menu Profile Assignments</h3>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left py-3 px-4 text-gray-600 font-medium">Franchise</th>
              <th className="text-left py-3 px-4 text-gray-600 font-medium">Assigned Profile</th>
              <th className="text-left py-3 px-4 text-gray-600 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {FRANCHISES.map(f => {
              const mp = MENU_PROFILES.find(m => m.id === CURRENT_MENU[f.id]);
              return (
                <tr key={f.id} className="border-b border-gray-100 hover:bg-amber-50 transition-colors">
                  <td className="py-3 px-4">
                    <p className="font-medium text-gray-900">{f.code}</p>
                    <p className="text-xs text-gray-400">{f.name}</p>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{mp ? mp.label : <span className="text-gray-400 italic">Not assigned</span>}</td>
                  <td className="py-3 px-4">
                    {mp
                      ? <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700 font-medium">Configured</span>
                      : <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-500 font-medium">Pending</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {toast && <Toast msg={toast} onClose={() => setToast('')} />}
    </div>
  );
}

// ── Tab: Assign Warehouse (S26) ────────────────────────────────────────────────
function WarehouseTab() {
  const [franchiseId, setFranchiseId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState('');

  const currentWarehouse = franchiseId ? WAREHOUSES.find(w => w.id === CURRENT_WH[franchiseId]) : null;

  const handleSave = () => {
    setSaved(true);
    if (franchiseId && warehouseId) {
      const franchise = FRANCHISES.find(f => f.id === franchiseId);
      const wh = WAREHOUSES.find(w => w.id === warehouseId);
      setToast(`Warehouse "${wh?.label}" assigned to ${franchise?.code}`);
      setTimeout(() => setToast(''), 4000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-700">
        <strong>S26 – Assign Warehouse Mapping:</strong> Link a franchise to its designated supply warehouse for order fulfillment.
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-xl">
        <h3 className="font-semibold text-gray-900 mb-4">New Warehouse Assignment</h3>
        <div className="space-y-4">
          <div>
            <label htmlFor="wt-franchise" className="block text-sm font-medium text-gray-700 mb-1">Franchise <span className="text-red-500">*</span></label>
            <div className="relative">
              <select id="wt-franchise" value={franchiseId} onChange={e => { setFranchiseId(e.target.value); setWarehouseId(''); setSaved(false); }}
                className={`w-full appearance-none px-4 py-2.5 pr-10 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white ${saved && !franchiseId ? 'border-red-400' : 'border-gray-200'}`}>
                <option value="">Select a franchise...</option>
                {FRANCHISES.map(f => <option key={f.id} value={f.id}>{f.code} — {f.name}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {franchiseId && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500 mb-1">Current Warehouse</p>
              {currentWarehouse
                ? <p className="text-sm font-medium text-gray-900">{currentWarehouse.label}</p>
                : <p className="text-sm text-gray-400 italic">No warehouse mapped</p>}
            </div>
          )}

          <div>
            <label htmlFor="wt-warehouse" className="block text-sm font-medium text-gray-700 mb-1">Warehouse <span className="text-red-500">*</span></label>
            <div className="relative">
              <select id="wt-warehouse" value={warehouseId} onChange={e => setWarehouseId(e.target.value)}
                className={`w-full appearance-none px-4 py-2.5 pr-10 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white ${saved && !warehouseId ? 'border-red-400' : 'border-gray-200'}`}>
                <option value="">Select a warehouse...</option>
                {WAREHOUSES.map(w => <option key={w.id} value={w.id}>{w.label}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white">
            <Save className="w-4 h-4" /> Save Assignment
          </button>
        </div>
      </div>

      {/* Summary Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Current Warehouse Assignments</h3>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left py-3 px-4 text-gray-600 font-medium">Franchise</th>
              <th className="text-left py-3 px-4 text-gray-600 font-medium">Assigned Warehouse</th>
              <th className="text-left py-3 px-4 text-gray-600 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {FRANCHISES.map(f => {
              const wh = WAREHOUSES.find(w => w.id === CURRENT_WH[f.id]);
              return (
                <tr key={f.id} className="border-b border-gray-100 hover:bg-amber-50 transition-colors">
                  <td className="py-3 px-4">
                    <p className="font-medium text-gray-900">{f.code}</p>
                    <p className="text-xs text-gray-400">{f.name}</p>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{wh ? wh.label : <span className="text-gray-400 italic">Not assigned</span>}</td>
                  <td className="py-3 px-4">
                    {wh
                      ? <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700 font-medium">Configured</span>
                      : <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-500 font-medium">Pending</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {toast && <Toast msg={toast} onClose={() => setToast('')} />}
    </div>
  );
}

// ── Tab: Approve Supplier List (S27) ──────────────────────────────────────────
function SupplierListTab() {
  const [franchiseId, setFranchiseId] = useState('fr-001');
  const [selected, setSelected] = useState<string[]>(APPROVED_SUPPLIERS['fr-001'] ?? []);
  const [toast, setToast] = useState('');

  const handleToggle = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleSave = () => {
    const franchise = FRANCHISES.find(f => f.id === franchiseId);
    setToast(`Supplier list updated for ${franchise?.code} (${selected.length} approved)`);
    setTimeout(() => setToast(''), 4000);
  };

  const handleFranchiseChange = (id: string) => {
    setFranchiseId(id);
    setSelected(APPROVED_SUPPLIERS[id] ?? []);
  };

  const statusOrder: Record<Supplier['status'], number> = { APPROVED: 0, PENDING: 1, REJECTED: 2 };
  const sortedSuppliers = [...SUPPLIERS].sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-700">
        <strong>S27 – Approve Supplier List:</strong> Define which suppliers a franchise is allowed to purchase from.
      </div>

      {/* Franchise selector */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-end gap-4">
          <div className="flex-1 max-w-sm">
            <label htmlFor="sl-franchise" className="block text-sm font-medium text-gray-700 mb-1">Franchise</label>
            <div className="relative">
              <select id="sl-franchise" value={franchiseId} onChange={e => handleFranchiseChange(e.target.value)}
                className="w-full appearance-none px-4 py-2.5 pr-10 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white">
                {FRANCHISES.map(f => <option key={f.id} value={f.id}>{f.code} — {f.name}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
          <p className="text-sm text-gray-500 pb-1">{selected.length} supplier(s) selected</p>
        </div>

        <div className="mt-4 space-y-2">
          {sortedSuppliers.map(sp => {
            const isChecked = selected.includes(sp.id);
            return (
              <label key={sp.id} htmlFor={`sp-chk-${sp.id}`}
                className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${isChecked ? 'border-amber-300 bg-amber-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                <div className="flex items-center gap-3">
                  <input id={`sp-chk-${sp.id}`} type="checkbox" checked={isChecked} onChange={() => handleToggle(sp.id)}
                    className="w-4 h-4 accent-amber-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{sp.name}</p>
                    <p className="text-xs text-gray-400">{sp.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {sp.status === 'APPROVED' && <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700">Global Approved</span>}
                  {sp.status === 'PENDING' && <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700">Pending Review</span>}
                  {sp.status === 'REJECTED' && <span className="px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-700">Rejected</span>}
                  {isChecked ? <CheckCircle className="w-4 h-4 text-amber-600" /> : <XCircle className="w-4 h-4 text-gray-300" />}
                </div>
              </label>
            );
          })}
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium">
            <Save className="w-4 h-4" /> Save Supplier List
          </button>
          <button onClick={() => setSelected(APPROVED_SUPPLIERS[franchiseId] ?? [])} className="px-5 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">
            Reset
          </button>
        </div>
      </div>

      {toast && <Toast msg={toast} onClose={() => setToast('')} />}
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export function OperationalConfig() {
  const [activeTab, setActiveTab] = useState<'menu' | 'warehouse' | 'supplier'>('menu');

  const TABS = [
    { key: 'menu' as const, label: 'Menu Profile', desc: 'S25 – Assign menu to franchise' },
    { key: 'warehouse' as const, label: 'Warehouse Mapping', desc: 'S26 – Assign warehouse to franchise' },
    { key: 'supplier' as const, label: 'Supplier List', desc: 'S27 – Approve supplier list' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Operational Configuration</h1>
        <p className="text-gray-600 mt-1">Assign & manage operational setup per franchise — S25 Menu · S26 Warehouse · S27 Suppliers</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {TABS.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex flex-col px-5 py-3 rounded-xl border text-left transition-colors ${activeTab === tab.key ? 'bg-amber-600 text-white border-amber-600' : 'bg-white border-gray-200 text-gray-700 hover:bg-amber-50 hover:border-amber-200'}`}>
            <span className="text-sm font-semibold">{tab.label}</span>
            <span className={`text-xs mt-0.5 ${activeTab === tab.key ? 'text-amber-100' : 'text-gray-400'}`}>{tab.desc}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'menu' && <MenuProfileTab />}
      {activeTab === 'warehouse' && <WarehouseTab />}
      {activeTab === 'supplier' && <SupplierListTab />}
    </div>
  );
}
