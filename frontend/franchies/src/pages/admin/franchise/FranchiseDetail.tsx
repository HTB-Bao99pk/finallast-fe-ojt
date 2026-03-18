import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { getFranchiseDetail, getFranchiseConfiguration, activateFranchise, deactivateFranchise } from '../../../features/franchise/api/franchiseApi';
import { ArrowLeft, Building2, Edit2, Power, Ban, FileText, Settings, CheckCircle, X, AlertTriangle, Clock, Globe, MapPin, Shield, RefreshCw, Plus, } from 'lucide-react';
import { FranchiseStatusBadge } from '../../../features/franchise/components/FranchiseBadges';
// ── Mock Data ─────────────────────────────────────────────────────────────────
const MOCK_FRANCHISE = {
    'fr-001': { franchiseId: 'fr-001', franchiseCode: 'CC-HN-001', franchiseName: 'Capital Coffee Hoàn Kiếm', address: '25 Đinh Tiên Hoàng, Hoàn Kiếm, Hà Nội', region: 'North', timezone: 'Asia/Ho_Chi_Minh', status: 'ACTIVE', onboardingStatus: 'COMPLETE', featureFlags: { loyaltyEnabled: true, onlineOrder: true, deliveryEnabled: false }, createdAt: '2025-01-10', updatedAt: '2026-02-28' },
    'fr-003': { franchiseId: 'fr-003', franchiseCode: 'CC-HCM-001', franchiseName: 'Capital Coffee District 1', address: '45 Nguyễn Huệ, Quận 1, TP.HCM', region: 'South', timezone: 'Asia/Ho_Chi_Minh', status: 'PENDING', onboardingStatus: 'IN_PROGRESS', featureFlags: { loyaltyEnabled: false, onlineOrder: false, deliveryEnabled: false }, createdAt: '2026-01-20', updatedAt: '2026-03-05' },
    'fr-005': { franchiseId: 'fr-005', franchiseCode: 'CC-DN-001', franchiseName: 'Capital Coffee Đà Nẵng', address: '12 Bạch Đằng, Hải Châu, Đà Nẵng', region: 'Central', timezone: 'Asia/Ho_Chi_Minh', status: 'SUSPENDED', onboardingStatus: 'COMPLETE', featureFlags: { loyaltyEnabled: true, onlineOrder: true, deliveryEnabled: true }, createdAt: '2024-11-01', updatedAt: '2026-01-15' },
};
const DEFAULT_FRANCHISE = { franchiseId: 'fr-001', franchiseCode: 'CC-HN-001', franchiseName: 'Capital Coffee Hoàn Kiếm', address: '25 Đinh Tiên Hoàng, Hoàn Kiếm, Hà Nội', region: 'North', timezone: 'Asia/Ho_Chi_Minh', status: 'ACTIVE', onboardingStatus: 'COMPLETE', featureFlags: { loyaltyEnabled: true, onlineOrder: true, deliveryEnabled: false }, createdAt: '2025-01-10', updatedAt: '2026-02-28' };
const OWNERSHIP_HISTORY = [
    { ownerId: 'user-101', name: 'Nguyễn Văn An', email: 'an.nguyen@capitalcoffee.com', role: 'Franchise Owner', startDate: '2025-01-10', status: 'ACTIVE' },
    { ownerId: 'user-092', name: 'Trần Thị Bình', email: 'binh.tran@capitalcoffee.com', role: 'Franchise Owner', startDate: '2024-05-01', status: 'CLOSED' },
];
const CONTRACTS = [
    { contractId: 'ct-001', contractNumber: 'CTR-2025-001', status: 'ACTIVE', startDate: '2025-01-10', endDate: '2027-01-09', royaltyRate: 5.5 },
    { contractId: 'ct-000', contractNumber: 'CTR-2024-001', status: 'TERMINATED', startDate: '2024-05-01', endDate: '2024-12-31', royaltyRate: 5 },
];
const CONFIG_ITEMS = [
    { key: 'opening_hours', label: 'Opening Hours', configured: true, value: 'Mon–Sun 07:00–22:00' },
    { key: 'menu_profile', label: 'Menu Profile', configured: true, value: 'Standard Menu v2' },
    { key: 'warehouse', label: 'Warehouse Mapping', configured: true, value: 'WH-HN-01 (Hà Nội Central)' },
    { key: 'supplier', label: 'Approved Supplier List', configured: true, value: '3 suppliers approved' },
];
const AUDIT = [
    { timestamp: '2026-02-28 14:32', action: 'STATUS_CHANGED', actor: 'admin@capitalcoffee.com', detail: 'Status changed from PENDING → ACTIVE' },
    { timestamp: '2026-02-20 09:00', action: 'OWNER_ASSIGNED', actor: 'admin@capitalcoffee.com', detail: 'Owner assigned: Nguyễn Văn An (user-101)' },
    { timestamp: '2025-01-10 08:00', action: 'FRANCHISE_CREATED', actor: 'system', detail: 'Franchise CC-HN-001 created' },
];
// ── Sub-components ─────────────────────────────────────────────────────────────
function EditIdentityDrawer({ franchise, onClose }) {
    const [form, setForm] = useState({ name: franchise.franchiseName, address: franchise.address, region: franchise.region, timezone: franchise.timezone });
    const [dirty, setDirty] = useState(false);
    const [saved, setSaved] = useState(false);
    const handleChange = (field, value) => { setForm(f => ({ ...f, [field]: value })); setDirty(true); };
    return (<div className="fixed inset-0 bg-black/30 z-50 flex justify-end">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Edit Franchise Identity</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500"/></button>
        </div>
        {saved ? (<div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <CheckCircle className="w-12 h-12 text-green-500 mb-3"/>
            <p className="text-lg font-semibold text-gray-900">Changes Saved</p>
            <button onClick={onClose} className="mt-6 px-6 py-2 bg-amber-600 text-white rounded-lg font-medium">Done</button>
          </div>) : (<>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="p-3 bg-amber-50 rounded-lg text-xs text-amber-800 flex items-center gap-2">
                <Shield className="w-4 h-4 flex-shrink-0"/>
                Franchise Code and Status are read-only.
              </div>
              {/* Read-only fields */}
              {[{ label: 'Franchise Code', value: franchise.franchiseCode }, { label: 'Status', value: franchise.status }].map(f => (<div key={f.label}>
                  <p className="text-xs font-medium text-gray-500 mb-1">{f.label}</p>
                  <div className="px-4 py-2.5 bg-gray-50 rounded-lg border border-gray-200 text-sm text-gray-500">{f.value}</div>
                </div>))}
              {/* Editable fields */}
              {[
                { id: 'edit-name', label: 'Franchise Name', field: 'name', value: form.name },
                { id: 'edit-address', label: 'Address', field: 'address', value: form.address },
            ].map(f => (<div key={f.field}>
                  <label htmlFor={f.id} className="block text-xs font-medium text-gray-700 mb-1">{f.label}</label>
                  <input id={f.id} type="text" value={f.value} onChange={e => handleChange(f.field, e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"/>
                </div>))}
              <div>
                <label htmlFor="edit-region" className="block text-xs font-medium text-gray-700 mb-1">Region</label>
                <select id="edit-region" value={form.region} onChange={e => handleChange('region', e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                  {['North', 'Central', 'South'].map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              {dirty && <div className="p-3 bg-yellow-50 rounded-lg text-xs text-yellow-800 flex items-center gap-2"><AlertTriangle className="w-4 h-4"/>You have unsaved changes.</div>}
            </div>
            <div className="flex gap-3 p-6 border-t border-gray-100">
              <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
              <button onClick={() => setSaved(true)} className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium">Save Changes</button>
            </div>
          </>)}
      </div>
    </div>);
}
function AssignOwnerModal({ onClose, action }) {
    const [form, setForm] = useState({ ownerId: '', role: 'Franchise Owner', effectiveDate: '' });
    const [saved, setSaved] = useState(false);
    if (saved)
        return (<div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm text-center">
        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3"/>
        <p className="font-semibold text-gray-900">Owner {action === 'assign' ? 'Assigned' : 'Changed'}</p>
        <button onClick={onClose} className="mt-4 px-6 py-2 bg-amber-600 text-white rounded-lg font-medium">Done</button>
      </div>
    </div>);
    return (<div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">{action === 'assign' ? 'Assign' : 'Change'} Franchise Owner</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500"/></button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label htmlFor="ao-owner" className="block text-sm font-medium text-gray-700 mb-1">Owner ID</label>
            <input id="ao-owner" type="text" value={form.ownerId} onChange={e => setForm(f => ({ ...f, ownerId: e.target.value }))} placeholder="user-XXX" className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"/>
          </div>
          <div>
            <label htmlFor="ao-role" className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select id="ao-role" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
              <option>Franchise Owner</option><option>Franchise Manager</option>
            </select>
          </div>
          <div>
            <label htmlFor="ao-date" className="block text-sm font-medium text-gray-700 mb-1">Effective Date</label>
            <input id="ao-date" type="date" value={form.effectiveDate} onChange={e => setForm(f => ({ ...f, effectiveDate: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"/>
          </div>
        </div>
        <div className="flex gap-3 p-6 pt-0">
          <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
          <button onClick={() => setSaved(true)} className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium">Confirm</button>
        </div>
      </div>
    </div>);
}
// ── Main Component ─────────────────────────────────────────────────────────────
export function FranchiseDetail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const id = searchParams.get('id') ?? 'fr-001';
  const rawTab = searchParams.get('tab');
  const [franchise, setFranchise] = useState(MOCK_FRANCHISE[id] ?? DEFAULT_FRANCHISE);
  const [activeTab, setActiveTab] = useState(rawTab !== null && rawTab !== void 0 ? rawTab : 'overview');
  const [showEdit, setShowEdit] = useState(false);
  const [showAssignOwner, setShowAssignOwner] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState('');
  const [configData, setConfigData] = useState(null);
  const [configLoading, setConfigLoading] = useState(false);
  const [configError, setConfigError] = useState('');
    const TABS = [
        { key: 'overview', label: 'Overview' },
        { key: 'ownership', label: 'Ownership' },
        { key: 'contracts', label: 'Contracts' },
        { key: 'config', label: 'Configuration' },
        { key: 'audit', label: 'Audit History' },
    ];

    useEffect(() => {
      let mounted = true;
      async function load() {
        setLoading(true);
        setError('');
        try {
          const resp = await getFranchiseDetail(id);
          const obj = resp?.data ?? resp;
          if (mounted && obj) setFranchise(obj);
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to load franchise detail';
          setError(message);
        } finally {
          if (mounted) setLoading(false);
        }
      }
      load();
      return () => { mounted = false; };
    }, [id]);

    useEffect(() => {
      let mounted = true;
      async function loadConfig() {
        setConfigLoading(true);
        setConfigError('');
        try {
          const resp = await getFranchiseConfiguration(id);
          const obj = resp?.data ?? resp;
          if (mounted) setConfigData(obj);
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to load configuration';
          if (mounted) setConfigError(message);
        } finally {
          if (mounted) setConfigLoading(false);
        }
      }
      loadConfig();
      return () => { mounted = false; };
    }, [id]);
    return (<div className="space-y-6">
      {loading && (<div className="p-3 text-sm text-gray-600">Loading franchise details…</div>)}
      {error && (<div className="p-3 text-sm text-red-600">{error}</div>)}
      {actionMsg && (<div className="p-3 text-sm text-green-700">{actionMsg}</div>)}
      {/* Back + Header */}
      <div>
        <button onClick={() => navigate('/admin/franchises')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-amber-700 mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4"/> Back to Franchise List
        </button>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-amber-100 p-3 rounded-xl"><Building2 className="w-8 h-8 text-amber-600"/></div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-900">{franchise.franchiseName}</h1>
                <FranchiseStatusBadge status={franchise.status} className="px-3 py-1 text-xs font-semibold" />
              </div>
              <p className="text-gray-500 text-sm mt-0.5 font-mono">{franchise.franchiseCode}</p>
            </div>
          </div>
            <div className="flex gap-2">
            <button onClick={() => setShowEdit(true)} className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">
              <Edit2 className="w-4 h-4"/> Edit
            </button>
            {franchise.status !== 'ACTIVE' && (<button onClick={async () => {
                  if (actionLoading) return;
                  setActionLoading(true);
                  setActionMsg('');
                  try {
                    const resp = await activateFranchise(id);
                    if (resp?.success === true) {
                      setActionMsg('Kích hoạt thành công');
                      setFranchise(f => ({ ...f, status: 'ACTIVE' }));
                    } else {
                      setActionMsg('Kích hoạt thất bại');
                    }
                  } catch (err) {
                    const message = err instanceof Error ? err.message : 'Kích hoạt thất bại';
                    setActionMsg(message);
                  } finally {
                    setActionLoading(false);
                    setTimeout(() => setActionMsg(''), 3000);
                  }
                }} className={`flex items-center gap-1.5 px-3 py-2 ${actionLoading ? 'bg-green-400' : 'bg-green-600 hover:bg-green-700'} text-white rounded-lg text-sm`}>
                <Power className="w-4 h-4"/> {actionLoading ? 'Processing…' : 'Activate'}
              </button>)}
            {franchise.status === 'ACTIVE' && (<button onClick={async () => {
                  if (actionLoading) return;
                  setActionLoading(true);
                  setActionMsg('');
                  try {
                    const resp = await deactivateFranchise(id);
                    if (resp?.success === true) {
                      setActionMsg('Hủy kích hoạt thành công');
                      setFranchise(f => ({ ...f, status: 'INACTIVE' }));
                    } else {
                      setActionMsg('Hủy kích hoạt thất bại');
                    }
                  } catch (err: unknown) {
                    const message = err instanceof Error ? err.message : 'Hủy kích hoạt thất bại';
                    setActionMsg(message);
                  } finally {
                    setActionLoading(false);
                    setTimeout(() => setActionMsg(''), 3000);
                  }
                }} className={`flex items-center gap-1.5 px-3 py-2 ${actionLoading ? 'bg-red-400' : 'bg-red-600 hover:bg-red-700'} text-white rounded-lg text-sm`}>
                <Ban className="w-4 h-4"/> {actionLoading ? 'Processing…' : 'Deactivate'}
              </button>)}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-1 -mb-px">
          {TABS.map(t => (<button key={t.key} onClick={() => setActiveTab(t.key)} className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === t.key ? 'border-amber-600 text-amber-700' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
              {t.label}
            </button>))}
        </nav>
      </div>

      {/* ── Tab: Overview ─────────────────────────────────────────────────── */}
      {activeTab === 'overview' && (<div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Identity</h3>
            <dl className="space-y-3">
              {[
                { icon: Shield, label: 'Franchise ID', value: franchise.franchiseId },
                { icon: Building2, label: 'Code', value: franchise.franchiseCode },
                { icon: MapPin, label: 'Address', value: franchise.address },
                { icon: Globe, label: 'Region', value: franchise.region },
                { icon: Clock, label: 'Timezone', value: franchise.timezone },
            ].map(({ icon: Icon, label, value }) => (<div key={label} className="flex items-start gap-3">
                  <Icon className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0"/>
                  <div><p className="text-xs text-gray-500">{label}</p><p className="text-sm font-medium text-gray-900">{value}</p></div>
                </div>))}
            </dl>
          </div>
          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Feature Flags</h3>
              <div className="space-y-2">
                {Object.entries(franchise.featureFlags).map(([key, val]) => (<div key={key} className="flex items-center justify-between py-1.5">
                    <span className="text-sm text-gray-700 capitalize">{key.replaceAll(/([A-Z])/g, ' $1')}</span>
                    <span className={`w-8 h-5 rounded-full flex items-center justify-end px-1 transition-colors ${val ? 'bg-amber-500' : 'bg-gray-300'}`}>
                      <span className="w-3.5 h-3.5 rounded-full bg-white shadow"/>
                    </span>
                  </div>))}
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Timestamps</h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-gray-500">Created</dt><dd className="font-medium text-gray-900">{franchise.createdAt}</dd></div>
                <div className="flex justify-between"><dt className="text-gray-500">Last Updated</dt><dd className="font-medium text-gray-900">{franchise.updatedAt}</dd></div>
                <div className="flex justify-between"><dt className="text-gray-500">Onboarding</dt><dd><span className="px-2 py-0.5 rounded-full text-xs bg-blue-100 text-blue-700">{franchise.onboardingStatus}</span></dd></div>
              </dl>
            </div>
          </div>
        </div>)}

      {/* ── Tab: Ownership ────────────────────────────────────────────────── */}
      {activeTab === 'ownership' && (<div className="space-y-6">
          {/* Current Owner */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Current Owner</h3>
              <div className="flex gap-2">
                <button onClick={() => setShowAssignOwner('assign')} className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-gray-700 rounded-lg text-xs hover:bg-gray-50">
                  <Plus className="w-3.5 h-3.5"/> Assign Owner
                </button>
                <button onClick={() => setShowAssignOwner('change')} className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs">
                  <RefreshCw className="w-3.5 h-3.5"/> Change Owner
                </button>
              </div>
            </div>
            {OWNERSHIP_HISTORY.filter(o => o.status === 'ACTIVE').map(o => (<div key={o.ownerId} className="flex items-center gap-4 p-4 bg-amber-50 rounded-lg border border-amber-100">
                <div className="w-12 h-12 bg-amber-600 rounded-full flex items-center justify-center text-white font-bold">{o.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{o.name}</p>
                  <p className="text-sm text-gray-500">{o.email}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{o.role} · Since {o.startDate}</p>
                </div>
                <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">Active</span>
              </div>))}
          </div>

          {/* Ownership History */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Ownership History</h3>
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-100">
                {['Owner', 'Email', 'Role', 'Start Date', 'Status'].map(h => <th key={h} className="text-left py-2 px-3 text-gray-500 font-medium text-xs">{h}</th>)}
              </tr></thead>
              <tbody>
                {OWNERSHIP_HISTORY.map(o => (<tr key={o.ownerId} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-2.5 px-3 font-medium text-gray-900">{o.name}</td>
                    <td className="py-2.5 px-3 text-gray-600">{o.email}</td>
                    <td className="py-2.5 px-3 text-gray-600">{o.role}</td>
                    <td className="py-2.5 px-3 text-gray-600">{o.startDate}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${o.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{o.status}</span>
                    </td>
                  </tr>))}
              </tbody>
            </table>
          </div>
        </div>)}

      {/* ── Tab: Contracts ────────────────────────────────────────────────── */}
      {activeTab === 'contracts' && (<div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Contracts</h3>
            <Link to="/admin/contracts" className="text-sm text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1">
              <FileText className="w-4 h-4"/> View All Contracts
            </Link>
          </div>
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-100">
              {['Contract #', 'Status', 'Start Date', 'End Date', 'Royalty Rate', 'Actions'].map(h => <th key={h} className="text-left py-3 px-4 text-gray-500 font-medium text-xs">{h}</th>)}
            </tr></thead>
            <tbody>
              {CONTRACTS.map(c => (<tr key={c.contractId} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">{c.contractNumber}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{c.status}</span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{c.startDate}</td>
                  <td className="py-3 px-4 text-gray-600">{c.endDate}</td>
                  <td className="py-3 px-4 text-gray-600">{c.royaltyRate}%</td>
                  <td className="py-3 px-4"><Link to={`/admin/contract-detail?id=${c.contractId}`} className="text-amber-600 hover:underline text-xs">View</Link></td>
                </tr>))}
            </tbody>
          </table>
        </div>)}

      {/* ── Tab: Configuration ────────────────────────────────────────────── */}
      {activeTab === 'config' && (<div className="space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Operational Readiness</h3>
            <div className="flex items-center gap-4 mb-3">
              <div className="flex-1 bg-gray-200 rounded-full h-3">
                <div
                  className="bg-amber-500 h-3 rounded-full"
                  style={{
                    width: `${(() => {
                      if (configData) {
                        const configured = ['openingHours', 'menuProfileAssigned', 'warehouseMappingConfigured', 'posEnabled', 'orderingEnabled', 'autoOrderEnabled'].filter(k => {
                          try {
                            return (
                              (k === 'openingHours' && Array.isArray(configData.openingHours) && configData.openingHours.length > 0) ||
                              (k === 'menuProfileAssigned' && !!configData.menuProfileAssigned) ||
                              (k === 'warehouseMappingConfigured' && !!configData.warehouseMappingConfigured) ||
                              (k === 'posEnabled' && !!configData.posEnabled) ||
                              (k === 'orderingEnabled' && !!configData.orderingEnabled) ||
                              (k === 'autoOrderEnabled' && !!configData.autoOrderEnabled)
                            );
                          } catch (e: unknown) {
                            console.error('Error checking feature flag', e);
                            return false;
                          }
                        }).length;
                        return (configured / 6) * 100;
                      }
                      return (CONFIG_ITEMS.filter(c => c.configured).length / CONFIG_ITEMS.length) * 100;
                    })()}%`,
                  }}
                />
              </div>
              <span className="text-sm font-semibold text-gray-700">
                {configData
                  ? `${(() => {
                      const configured = ['openingHours', 'menuProfileAssigned', 'warehouseMappingConfigured', 'posEnabled', 'orderingEnabled', 'autoOrderEnabled'].filter(k => {
                        try {
                          return (
                            (k === 'openingHours' && Array.isArray(configData.openingHours) && configData.openingHours.length > 0) ||
                            (k === 'menuProfileAssigned' && !!configData.menuProfileAssigned) ||
                            (k === 'warehouseMappingConfigured' && !!configData.warehouseMappingConfigured) ||
                            (k === 'posEnabled' && !!configData.posEnabled) ||
                            (k === 'orderingEnabled' && !!configData.orderingEnabled) ||
                            (k === 'autoOrderEnabled' && !!configData.autoOrderEnabled)
                          );
                        } catch (e: unknown) {
                          console.error('Error checking feature flag', e);
                          return false;
                        }
                      }).length;
                      return configured;
                    })()}/6 configured`
                  : `${CONFIG_ITEMS.filter(c => c.configured).length}/${CONFIG_ITEMS.length} configured`}
              </span>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {(configData ? [
              { key: 'openingHours', label: 'Opening Hours', configured: Array.isArray(configData.openingHours) && configData.openingHours.length > 0, value: Array.isArray(configData.openingHours) ? configData.openingHours.map(o => `${o.day}: ${o.open}–${o.close}`).join(', ') : 'Not configured' },
              { key: 'menuProfileAssigned', label: 'Menu Profile', configured: !!configData.menuProfileAssigned, value: configData.menuProfileAssigned ? configData.menuProfileAssigned.name || 'Assigned' : 'Not assigned' },
              { key: 'warehouseMappingConfigured', label: 'Warehouse Mapping', configured: !!configData.warehouseMappingConfigured, value: configData.warehouseMappingConfigured ? configData.warehouseMappingConfigured.description || 'Configured' : 'Not configured' },
              { key: 'posEnabled', label: 'POS Enabled', configured: !!configData.posEnabled, value: configData.posEnabled ? 'Enabled' : 'Disabled' },
              { key: 'orderingEnabled', label: 'Ordering Enabled', configured: !!configData.orderingEnabled, value: configData.orderingEnabled ? 'Enabled' : 'Disabled' },
              { key: 'autoOrderEnabled', label: 'Auto Order', configured: !!configData.autoOrderEnabled, value: configData.autoOrderEnabled ? 'Enabled' : 'Disabled' },
            ] : CONFIG_ITEMS).map(ci => (<div key={ci.key} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{ci.label}</p>
                    <p className="text-xs text-gray-500 mt-1">{ci.value}</p>
                  </div>
                  {ci.configured
                    ? <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0"/>
                    : <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0"/>}
                </div>
                <Link to="/admin/op-config" className="mt-3 text-xs text-amber-600 hover:underline flex items-center gap-1">
                  <Settings className="w-3 h-3"/> Manage
                </Link>
              </div>))}
          </div>
          {configLoading && <div className="text-sm text-gray-600">Loading configuration…</div>}
          {configError && <div className="text-sm text-red-600">{configError}</div>}
        </div>)}

      {/* ── Tab: Audit History ────────────────────────────────────────────── */}
      {activeTab === 'audit' && (<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Audit History</h3>
          <div className="space-y-3">
            {AUDIT.map((entry, idx) => (<div key={entry.timestamp} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-amber-500 mt-1 flex-shrink-0"/>
                  {idx < AUDIT.length - 1 && <div className="w-px flex-1 bg-gray-200 mt-1"/>}
                </div>
                <div className="pb-4">
                  <p className="text-xs text-gray-500">{entry.timestamp} · {entry.actor}</p>
                  <p className="text-sm font-medium text-gray-900 mt-0.5">{entry.action.replaceAll('_', ' ')}</p>
                  <p className="text-sm text-gray-600">{entry.detail}</p>
                </div>
              </div>))}
          </div>
        </div>)}

      {/* Modals */}
      {showEdit && <EditIdentityDrawer franchise={franchise} onClose={() => setShowEdit(false)}/>}
      {showAssignOwner && <AssignOwnerModal action={showAssignOwner} onClose={() => setShowAssignOwner(null)}/>}
    </div>);
}

