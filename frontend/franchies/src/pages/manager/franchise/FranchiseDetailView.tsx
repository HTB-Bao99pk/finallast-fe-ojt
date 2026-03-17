import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { http } from '../../utils/axiosClient';
import {
  getFranchiseDetail,
  getFranchiseConfiguration,
  suspendFranchise,
  changeOwner,
  attachOwner,
  assignMenuProfile,
  approveSuppliers,
} from '../../features/franchise/api/franchiseApi';
import {
  ArrowLeft,
  Building2,
  MapPin,
  Clock,
  Users,
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../../components/ui/dialog';
import { FranchiseStatusBadge } from '../../features/franchise/components/FranchiseBadges';

const MOCK_FRANCHISES = {
  'fr-001': {
    franchiseId: 'fr-001',
    franchiseCode: 'CC-HN-001',
    franchiseName: 'Capital Coffee Hoàn Kiếm',
    region: 'North',
    timezone: 'Asia/Ho_Chi_Minh',
    address: '12 Lý Thái Tổ, Hoàn Kiếm, Hà Nội',
    status: 'ACTIVE',
    onboardingStatus: 'COMPLETE',
    createdAt: '2025-01-10',
    updatedAt: '2026-02-28',
    owner: {
      name: 'Nguyễn Văn An',
      email: 'an.nguyen@capitalcoffee.com',
      phone: '+84 912 345 678',
      assignedSince: '2025-01-10',
    },
    featureFlags: {
      loyaltyEnabled: true,
      onlineOrderEnabled: true,
      deliveryEnabled: false,
    },
  },
  'fr-004': {
    franchiseId: 'fr-004',
    franchiseCode: 'CC-HCM-002',
    franchiseName: 'Capital Coffee District 7',
    region: 'South',
    timezone: 'Asia/Ho_Chi_Minh',
    address: '200 Nguyễn Văn Linh, Q7, TP. Hồ Chí Minh',
    status: 'ACTIVE',
    onboardingStatus: 'COMPLETE',
    createdAt: '2025-05-10',
    updatedAt: '2026-02-20',
    owner: {
      name: 'Trần Thị Bình',
      email: 'binh.tran@capitalcoffee.com',
      phone: '+84 908 765 432',
      assignedSince: '2025-05-10',
    },
    featureFlags: {
      loyaltyEnabled: true,
      onlineOrderEnabled: true,
      deliveryEnabled: true,
    },
  },
};

const DEFAULT_FRANCHISE = {
  franchiseId: 'fr-001',
  franchiseCode: 'CC-HN-001',
  franchiseName: 'Capital Coffee Hoàn Kiếm',
  region: 'North',
  timezone: 'Asia/Ho_Chi_Minh',
  address: '12 Lý Thái Tổ, Hoàn Kiếm, Hà Nội',
  status: 'ACTIVE',
  onboardingStatus: 'COMPLETE',
  createdAt: '2025-01-10',
  updatedAt: '2026-02-28',
  owner: {
    name: 'Nguyễn Văn An',
    email: 'an.nguyen@capitalcoffee.com',
    phone: '+84 912 345 678',
    assignedSince: '2025-01-10',
  },
  featureFlags: {
    loyaltyEnabled: true,
    onlineOrderEnabled: true,
    deliveryEnabled: false,
  },
};

export function FranchiseDetailView() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const id = searchParams.get('id') ?? 'fr-001';

  const [franchise, setFranchise] = useState(
    MOCK_FRANCHISES[id] ?? DEFAULT_FRANCHISE
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [configData, setConfigData] = useState(null);
  const [configLoading, setConfigLoading] = useState(false);
  const [configError, setConfigError] = useState('');

  const [activeTab, setActiveTab] = useState('overview');

  const owner = franchise?.owner ?? { name: '' };
  const featureFlags = franchise?.featureFlags ?? {};

  const TABS = [
    { key: 'overview', label: 'Overview' },
    { key: 'ownership', label: 'Ownership' },
    { key: 'configuration', label: 'Configuration' },
  ];

  useEffect(() => {
    let mounted = true;

    async function loadDetail() {
      setLoading(true);
      setError('');

        try {
        const resp = await getFranchiseDetail(id);
        const obj = resp?.data ?? resp;

        if (mounted && obj) {
          setFranchise(obj);
        }
      } catch (err) {
        if (mounted) {
          setError(err?.message || 'Failed to load franchise detail');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadDetail();

    return () => {
      mounted = false;
    };
  }, [id]);

  // Helper to reload franchise detail on demand
  async function reloadDetail() {
    try {
        const resp = await getFranchiseDetail(id);
      const obj = resp?.data ?? resp;
      if (obj) setFranchise(obj);
    } catch (err) {
      // ignore here; main UI shows errors from initial load
    }
  }

  async function handleSuspend() {
    if (!window.confirm('Suspend this franchise?')) return;

    try {
        setLoading(true);
        const resp = await suspendFranchise(id);
        if (resp && (resp.success === true || resp.message || resp.data)) {
          window.alert('Suspend successful');
        } else {
          window.alert('Suspend completed');
        }
        await reloadDetail();
    } catch (err) {
      window.alert('Suspend failed: ' + (err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  async function handleChangeOwner() {
    const newOwnerId = window.prompt('Enter new ownerId (UUID):');
    if (!newOwnerId) return;
    const role = window.prompt('Enter role (e.g. MANAGER):', 'MANAGER') || 'MANAGER';
    const effectiveDate = window.prompt('Enter effectiveDate (YYYY-MM-DD):', new Date().toISOString().slice(0, 10));

    try {
      setLoading(true);
      const payload = { newOwnerId, role, effectiveDate };
      const resp = await changeOwner(id, payload);
      if (resp && (resp.success === true || resp.message || resp.data)) {
        window.alert('Change owner successful');
      } else {
        window.alert('Change owner completed');
      }
      await reloadDetail();
    } catch (err) {
      window.alert('Change owner failed: ' + (err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  async function handleAttachOwner() {
    const ownerId = window.prompt('Enter ownerId (UUID):');
    if (!ownerId) return;
    const role = window.prompt('Enter role (e.g. MANAGER):', 'MANAGER') || 'MANAGER';
    const effectiveDate = window.prompt('Enter effectiveDate (YYYY-MM-DD):', new Date().toISOString().slice(0, 10));

    try {
      setLoading(true);
      const payload = { ownerId, role, effectiveDate };
      const resp = await attachOwner(id, payload);
      if (resp && (resp.success === true || resp.message || resp.data)) {
        window.alert('Attach owner successful');
      } else {
        window.alert('Attach owner completed');
      }
      await reloadDetail();
    } catch (err) {
      window.alert('Attach owner failed: ' + (err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let mounted = true;

    async function loadConfig() {
      setConfigLoading(true);
      setConfigError('');

        try {
        const resp = await getFranchiseConfiguration(id);
        const obj = resp?.data ?? resp;

        if (mounted) {
          setConfigData(obj);
        }
      } catch (err) {
        if (mounted) {
          setConfigError(err?.message || 'Failed to load configuration');
        }
      } finally {
        if (mounted) {
          setConfigLoading(false);
        }
      }
    }

    loadConfig();

    return () => {
      mounted = false;
    };
  }, [id]);

  const configItems = configData
    ? [
        {
          key: 'openingHours',
          label: 'Opening Hours',
          value: Array.isArray(configData.openingHours)
            ? configData.openingHours
                .map((o) => `${o.day}: ${o.open}–${o.close}`)
                .join(', ')
            : 'Not configured',
          configured:
            Array.isArray(configData.openingHours) &&
            configData.openingHours.length > 0,
        },
        {
          key: 'menuProfileAssigned',
          label: 'Menu Profile',
          value: configData.menuProfileAssigned
            ? configData.menuProfileAssigned.name || 'Assigned'
            : 'Not assigned',
          configured: !!configData.menuProfileAssigned,
        },
        {
          key: 'warehouseMappingConfigured',
          label: 'Warehouse Mapping',
          value: configData.warehouseMappingConfigured
            ? configData.warehouseMappingConfigured.description || 'Configured'
            : 'Not configured',
          configured: !!configData.warehouseMappingConfigured,
        },
        {
          key: 'posEnabled',
          label: 'POS Enabled',
          value: configData.posEnabled ? 'Enabled' : 'Disabled',
          configured: !!configData.posEnabled,
        },
        {
          key: 'orderingEnabled',
          label: 'Ordering Enabled',
          value: configData.orderingEnabled ? 'Enabled' : 'Disabled',
          configured: !!configData.orderingEnabled,
        },
        {
          key: 'autoOrderEnabled',
          label: 'Auto Order',
          value: configData.autoOrderEnabled ? 'Enabled' : 'Disabled',
          configured: !!configData.autoOrderEnabled,
        },
      ]
    : [
        {
          key: 'openingHours',
          label: 'Opening Hours',
          value: 'Not configured',
          configured: false,
        },
        {
          key: 'menuProfileAssigned',
          label: 'Menu Profile',
          value: 'Not assigned',
          configured: false,
        },
        {
          key: 'warehouseMappingConfigured',
          label: 'Warehouse Mapping',
          value: 'Not configured',
          configured: false,
        },
        {
          key: 'posEnabled',
          label: 'POS Enabled',
          value: 'Disabled',
          configured: false,
        },
      ];

  // Menu profile / suppliers UI state
  const [menuProfiles, setMenuProfiles] = useState([]);
  const [showMenuDialog, setShowMenuDialog] = useState(false);
  const [selectedMenuProfile, setSelectedMenuProfile] = useState('');

  const [suppliers, setSuppliers] = useState([]);
  const [selectedSuppliers, setSelectedSuppliers] = useState(new Set());
  const [showSuppliersDialog, setShowSuppliersDialog] = useState(false);

  // fetch menu profiles and supplier list when config tab active
  useEffect(() => {
    let mounted = true;
    async function loadAux() {
      try {
        // try to fetch menu profiles
        const mp = await http('/menu-profiles').catch(() => null);
        if (mounted && mp && Array.isArray(mp)) setMenuProfiles(mp);
      } catch (e) {}

      try {
        const sp = await http('/suppliers?page=0&size=200').catch(() => null);
        if (mounted && sp) setSuppliers(sp?.content ?? sp ?? []);
      } catch (e) {}
    }

    if (activeTab === 'configuration') loadAux();
    return () => (mounted = false);
  }, [activeTab]);

  function toggleSupplier(id) {
    setSelectedSuppliers(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  async function handleAssignMenuProfile() {
    if (!selectedMenuProfile) return window.alert('Please choose a menu profile');
    try {
      setLoading(true);
      const resp = await assignMenuProfile(id, selectedMenuProfile);
      if (resp && (resp.success === true || resp.data)) {
        window.alert('Assign menu profile successful');
      } else {
        window.alert('Assign menu profile completed');
      }
      setShowMenuDialog(false);
      await reloadDetail();
    } catch (err) {
      window.alert('Assign failed: ' + (err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  async function handleApproveSuppliers() {
    if (!franchise?.franchiseId) return window.alert('Missing franchise id');
    const ids = Array.from(selectedSuppliers);
    if (ids.length === 0) return window.alert('Pick at least one supplier');
    try {
      setLoading(true);
      const resp = await approveSuppliers(id, ids);
      if (resp && (resp.success === true || resp.data)) {
        window.alert('Approve suppliers successful');
      } else {
        window.alert('Approve suppliers completed');
      }
      setShowSuppliersDialog(false);
      await reloadDetail();
    } catch (err) {
      window.alert('Approve failed: ' + (err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {loading && (
        <div className="p-3 text-sm text-gray-600">
          Loading franchise details…
        </div>
      )}

      {error && <div className="p-3 text-sm text-red-600">{error}</div>}

      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/manager/franchises')}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">
                {franchise.franchiseName}
              </h1>
              <FranchiseStatusBadge
                status={franchise.status}
                bordered
                className="px-3 py-1 text-sm"
              />
            </div>

            <p className="mt-1 text-sm text-gray-500">
              {franchise.franchiseCode} · {franchise.region} · Read-only view
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-500">
          Manager View
        </div>
      </div>

      <div className="flex gap-1 border-b border-gray-200">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`-mb-px border-b-2 px-5 py-3 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'border-amber-600 text-amber-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-900">
                <Building2 className="h-4 w-4 text-amber-600" />
                Franchise Identity
              </h2>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Franchise ID', value: franchise.franchiseId },
                  { label: 'Franchise Code', value: franchise.franchiseCode },
                  { label: 'Region', value: franchise.region },
                  { label: 'Timezone', value: franchise.timezone },
                  {
                    label: 'Onboarding Status',
                    value: franchise.onboardingStatus,
                  },
                  {
                    label: 'Status',
                    value: <FranchiseStatusBadge status={franchise.status} />,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg bg-gray-50 p-3"
                  >
                    <p className="mb-0.5 text-xs text-gray-500">{item.label}</p>
                    <div className="text-sm font-medium text-gray-900">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-gray-900">
                <MapPin className="h-4 w-4 text-amber-600" />
                Address
              </h2>
              <p className="text-gray-700">{franchise.address}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 text-sm font-semibold text-gray-900">
                Feature Flags
              </h2>

              {[
                { key: 'loyaltyEnabled', label: 'Loyalty Program' },
                { key: 'onlineOrderEnabled', label: 'Online Orders' },
                { key: 'deliveryEnabled', label: 'Delivery' },
              ].map((flag) => {
                const enabled = featureFlags[flag.key] ?? false;

                return (
                  <div
                    key={flag.key}
                    className="flex items-center justify-between border-b border-gray-50 py-2 last:border-0"
                  >
                    <span className="text-sm text-gray-700">{flag.label}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        enabled
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {enabled ? 'ON' : 'OFF'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
                <Clock className="h-4 w-4 text-amber-500" />
                Timestamps
              </h2>

              {[
                { label: 'Created At', value: franchise.createdAt },
                { label: 'Last Updated', value: franchise.updatedAt },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex justify-between border-b border-gray-50 py-1.5 last:border-0"
                >
                  <span className="text-xs text-gray-500">{item.label}</span>
                  <span className="text-xs font-medium text-gray-900">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ownership' && (
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 flex items-center gap-2 text-base font-semibold text-gray-900">
            <Users className="h-4 w-4 text-amber-600" />
            Current Owner
          </h2>

          <div className="rounded-xl border border-amber-100 bg-amber-50 p-5">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-600 text-xl font-bold text-white">
                {owner.name ? owner.name[0] : '-'}
              </div>

              <div>
                <p className="text-lg font-semibold text-gray-900">
                  {owner.name || '-'}
                </p>
                <p className="text-sm text-gray-500">{owner.email || '-'}</p>
                <p className="text-sm text-gray-500">{owner.phone || '-'}</p>
                <p className="mt-2 text-xs text-amber-700">
                  Owner since {owner.assignedSince || '-'}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              {(franchise && (franchise.owner || franchise.ownerId)) ? (
                <>
                  <button
                    onClick={handleSuspend}
                    className="rounded bg-red-600 px-3 py-1 text-sm font-medium text-white hover:bg-red-700"
                  >
                    Suspend
                  </button>

                  <button
                    onClick={handleChangeOwner}
                    className="rounded bg-blue-600 px-3 py-1 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    Change
                  </button>
                </>
              ) : (
                <button
                  onClick={handleAttachOwner}
                  className="rounded bg-amber-600 px-3 py-1 text-sm font-medium text-white hover:bg-amber-700"
                >
                  Gắn ownerId
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      {activeTab === 'configuration' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
            Configuration details below. Use the dedicated config pages for
            edits.
          </div>

          {/* Menu Profile + Allowed Suppliers quick cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">Menu Profile</p>
                  <p className="mt-1 text-xs text-gray-500">{configData?.menuProfileAssigned?.name ?? 'Not assigned'}</p>
                </div>
                <div>
                  <button onClick={() => { setSelectedMenuProfile(configData?.menuProfileAssigned?.id ?? ''); setShowMenuDialog(true); }} className="px-3 py-1 rounded bg-amber-50 text-amber-700 border border-amber-200 text-sm">Assign / Change</button>
                </div>
              </div>
              <p className="text-xs text-gray-500">Assign a menu profile to control the product catalog sold at this franchise.</p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">Allowed Suppliers</p>
                  <p className="mt-1 text-xs text-gray-500">{configData?.supplierList?.length ? `${configData.supplierList.length} approved` : 'No suppliers approved'}</p>
                </div>
                <div>
                  <button onClick={() => { setSelectedSuppliers(new Set((configData?.supplierList||[]).map(s => s.id))); setShowSuppliersDialog(true); }} className="px-3 py-1 rounded bg-amber-50 text-amber-700 border border-amber-200 text-sm">Approve</button>
                </div>
              </div>
              <p className="text-xs text-gray-500">Approve which suppliers this franchise may purchase from.</p>
            </div>
          </div>

          {configLoading && (
            <div className="text-sm text-gray-600">Loading configuration…</div>
          )}

          {configError && (
            <div className="text-sm text-red-600">{configError}</div>
          )}

          {/* Assign Menu Profile Dialog */}
          <Dialog open={showMenuDialog} onOpenChange={setShowMenuDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Assign Menu Profile</DialogTitle>
                <DialogDescription>Select a menu profile to assign to this franchise.</DialogDescription>
              </DialogHeader>

              <div className="mt-4">
                <label className="text-xs text-gray-500">Franchise</label>
                <div className="mt-1 p-3 bg-gray-50 rounded">{franchise.franchiseName}</div>

                <label className="text-xs text-gray-500 mt-3">New Menu Profile</label>
                <select value={selectedMenuProfile} onChange={e => setSelectedMenuProfile(e.target.value)} className="mt-1 w-full border px-3 py-2 rounded">
                  <option value="">-- choose --</option>
                  {menuProfiles.length > 0 ? menuProfiles.map(mp => (<option key={mp.id} value={mp.id}>{mp.name}</option>)) : (
                    // fallback mock options
                    [
                      { id: 'mp-std', name: 'Standard Drink Menu' },
                      { id: 'mp-food', name: 'Food + Drinks' },
                    ].map(mp => (<option key={mp.id} value={mp.id}>{mp.name}</option>))
                  )}
                </select>
              </div>

              <DialogFooter>
                <div className="flex gap-2">
                  <button onClick={() => setShowMenuDialog(false)} className="px-3 py-1 rounded border">Cancel</button>
                  <button onClick={handleAssignMenuProfile} className="px-3 py-1 rounded bg-amber-600 text-white">Assign</button>
                </div>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Approve Suppliers Dialog */}
          <Dialog open={showSuppliersDialog} onOpenChange={setShowSuppliersDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Approve Suppliers</DialogTitle>
                <DialogDescription>Select suppliers to approve for this franchise.</DialogDescription>
              </DialogHeader>

              <div className="mt-4 max-h-60 overflow-auto">
                {(suppliers.length > 0 ? suppliers : [{ id: 's-1', name: 'Supplier A' }, { id: 's-2', name: 'Supplier B' }]).map(s => (
                  <label key={s.id} className="flex items-center gap-3 p-2 border-b">
                    <input type="checkbox" checked={selectedSuppliers.has(s.id)} onChange={() => toggleSupplier(s.id)} />
                    <div>
                      <div className="font-medium text-sm">{s.name || s.companyName || s.title}</div>
                      <div className="text-xs text-gray-500">{s.code || s.id}</div>
                    </div>
                  </label>
                ))}
              </div>

              <DialogFooter>
                <div className="flex gap-2">
                  <button onClick={() => setShowSuppliersDialog(false)} className="px-3 py-1 rounded border">Cancel</button>
                  <button onClick={handleApproveSuppliers} className="px-3 py-1 rounded bg-amber-600 text-white">Approve</button>
                </div>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {configItems.map((item) => (
              <div
                key={item.key}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {item.label}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">{item.value}</p>
                  </div>

                  <span
                    className={`rounded-full px-2 py-1 text-xs font-medium ${
                      item.configured
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {item.configured ? 'Configured' : 'Not'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
