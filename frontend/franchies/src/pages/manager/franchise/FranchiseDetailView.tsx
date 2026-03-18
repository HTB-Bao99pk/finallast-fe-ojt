import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { http } from '../../../utils/axiosClient';
import {
  getFranchiseDetail,
  getFranchiseConfiguration,
  suspendFranchise,
  changeOwner,
  attachOwner,
  assignMenuProfile,
  approveSuppliers,
} from '../../../features/franchise/api/franchiseApi';
import { ArrowLeft, Building2, MapPin, Clock, Users } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '../../../components/ui/dialog';
import { FranchiseStatusBadge } from '../../../features/franchise/components/FranchiseBadges';

type Owner = {
  name?: string;
  email?: string;
  phone?: string;
  assignedSince?: string;
};

type FeatureFlags = {
  loyaltyEnabled?: boolean;
  onlineOrderEnabled?: boolean;
  deliveryEnabled?: boolean;
};

type Franchise = {
  franchiseId?: string;
  franchiseCode?: string;
  franchiseName?: string;
  region?: string;
  timezone?: string;
  address?: string;
  status?: string;
  onboardingStatus?: string;
  createdAt?: string;
  updatedAt?: string;
  owner?: Owner | null;
  ownerId?: string | null;
  featureFlags?: FeatureFlags;
};

type OpeningHour = {
  day?: string;
  open?: string;
  close?: string;
};

type MenuProfile = {
  id: string;
  name?: string;
};

type Supplier = {
  id: string;
  name?: string;
  companyName?: string;
  title?: string;
  code?: string;
};

type WarehouseMappingConfigured = {
  description?: string;
};

type FranchiseConfiguration = {
  openingHours?: OpeningHour[];
  menuProfileAssigned?: MenuProfile | null;
  warehouseMappingConfigured?: WarehouseMappingConfigured | null;
  posEnabled?: boolean;
  orderingEnabled?: boolean;
  autoOrderEnabled?: boolean;
  supplierList?: Supplier[];
};

type ConfigItem = {
  key: string;
  label: string;
  value: string;
  configured: boolean;
};

const EMPTY_FRANCHISE: Franchise = {
  franchiseId: '',
  franchiseCode: '',
  franchiseName: '',
  region: '',
  timezone: '',
  address: '',
  status: '',
  onboardingStatus: '',
  createdAt: '',
  updatedAt: '',
  owner: null,
  ownerId: null,
  featureFlags: {
    loyaltyEnabled: false,
    onlineOrderEnabled: false,
    deliveryEnabled: false,
  },
};

const FALLBACK_MENU_PROFILES: MenuProfile[] = [
  { id: 'mp-std', name: 'Standard Drink Menu' },
  { id: 'mp-food', name: 'Food + Drinks' },
];

const FALLBACK_SUPPLIERS: Supplier[] = [
  { id: 's-1', name: 'Supplier A' },
  { id: 's-2', name: 'Supplier B' },
];

export function FranchiseDetailView() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const id = searchParams.get('id') ?? '';

  const [franchise, setFranchise] = useState<Franchise>(EMPTY_FRANCHISE);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const [configData, setConfigData] = useState<FranchiseConfiguration | null>(null);
  const [configLoading, setConfigLoading] = useState<boolean>(false);
  const [configError, setConfigError] = useState<string>('');

  const [activeTab, setActiveTab] = useState<'overview' | 'ownership' | 'configuration'>('overview');

  const [menuProfiles, setMenuProfiles] = useState<MenuProfile[]>([]);
  const [showMenuDialog, setShowMenuDialog] = useState<boolean>(false);
  const [selectedMenuProfile, setSelectedMenuProfile] = useState<string>('');

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [selectedSuppliers, setSelectedSuppliers] = useState<Set<string>>(new Set());
  const [showSuppliersDialog, setShowSuppliersDialog] = useState<boolean>(false);

  const owner: Owner = franchise.owner ?? {};
  const featureFlags: FeatureFlags = franchise.featureFlags ?? {};

  const TABS = [
    { key: 'overview', label: 'Overview' },
    { key: 'ownership', label: 'Ownership' },
    { key: 'configuration', label: 'Configuration' },
  ] as const;

  useEffect(() => {
    let mounted = true;

    async function loadDetail() {
      if (!id) {
        setError('Missing franchise id');
        return;
      }

      setLoading(true);
      setError('');

      try {
        const resp = await getFranchiseDetail(id);
        const obj = (resp?.data ?? resp) as Franchise | null;

        if (mounted && obj) {
          setFranchise({
            ...EMPTY_FRANCHISE,
            ...obj,
            owner: obj.owner ?? null,
            featureFlags: obj.featureFlags ?? EMPTY_FRANCHISE.featureFlags,
          });
        }
      } catch (err: unknown) {
        if (mounted) {
          const message =
            err instanceof Error ? err.message : 'Failed to load franchise detail';
          setError(message);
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

  async function reloadDetail() {
    if (!id) return;

    try {
      const resp = await getFranchiseDetail(id);
      const obj = (resp?.data ?? resp) as Franchise | null;

      if (obj) {
        setFranchise({
          ...EMPTY_FRANCHISE,
          ...obj,
          owner: obj.owner ?? null,
          featureFlags: obj.featureFlags ?? EMPTY_FRANCHISE.featureFlags,
        });
      }
    } catch {
      // ignore reload errors
    }
  }

  async function handleSuspend() {
    if (!id) {
      globalThis.alert('Missing franchise id');
      return;
    }

    if (!globalThis.confirm('Suspend this franchise?')) return;

    try {
      setLoading(true);
      const resp = await suspendFranchise(id);

      if (resp && (resp.success === true || resp.message || resp.data)) {
        globalThis.alert('Suspend successful');
      } else {
        globalThis.alert('Suspend completed');
      }

      await reloadDetail();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : JSON.stringify(err);
      globalThis.alert(`Suspend failed: ${message}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleChangeOwner() {
    if (!id) {
      globalThis.alert('Missing franchise id');
      return;
    }

    const newOwnerId = globalThis.prompt('Enter new ownerId (UUID):');
    if (!newOwnerId) return;

    const role = globalThis.prompt('Enter role (e.g. MANAGER):', 'MANAGER') || 'MANAGER';
    const effectiveDate =
      globalThis.prompt(
        'Enter effectiveDate (YYYY-MM-DD):',
        new Date().toISOString().slice(0, 10)
      ) || new Date().toISOString().slice(0, 10);

    try {
      setLoading(true);
      const payload = { newOwnerId, role, effectiveDate };
      const resp = await changeOwner(id, payload);

      if (resp && (resp.success === true || resp.message || resp.data)) {
        globalThis.alert('Change owner successful');
      } else {
        globalThis.alert('Change owner completed');
      }

      await reloadDetail();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : JSON.stringify(err);
      globalThis.alert(`Change owner failed: ${message}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleAttachOwner() {
    if (!id) {
      globalThis.alert('Missing franchise id');
      return;
    }

    const ownerId = globalThis.prompt('Enter ownerId (UUID):');
    if (!ownerId) return;

    const role = globalThis.prompt('Enter role (e.g. MANAGER):', 'MANAGER') || 'MANAGER';
    const effectiveDate =
      globalThis.prompt(
        'Enter effectiveDate (YYYY-MM-DD):',
        new Date().toISOString().slice(0, 10)
      ) || new Date().toISOString().slice(0, 10);

    try {
      setLoading(true);
      const payload = { ownerId, role, effectiveDate };
      const resp = await attachOwner(id, payload);

      if (resp && (resp.success === true || resp.message || resp.data)) {
        globalThis.alert('Attach owner successful');
      } else {
        globalThis.alert('Attach owner completed');
      }

      await reloadDetail();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : JSON.stringify(err);
      globalThis.alert(`Attach owner failed: ${message}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let mounted = true;

    async function loadConfig() {
      if (!id) {
        setConfigError('Missing franchise id');
        return;
      }

      setConfigLoading(true);
      setConfigError('');

      try {
        const resp = await getFranchiseConfiguration(id);
        const obj = (resp?.data ?? resp) as FranchiseConfiguration | null;

        if (mounted) {
          setConfigData(obj);
        }
      } catch (err: unknown) {
        if (mounted) {
          const message =
            err instanceof Error ? err.message : 'Failed to load configuration';
          setConfigError(message);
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

  useEffect(() => {
    let mounted = true;

    async function loadAux() {
      try {
        const mp = await http('/menu-profiles').catch(() => null);
        let normalized: MenuProfile[] = [];
        if (Array.isArray(mp)) {
          normalized = mp as MenuProfile[];
        } else if (Array.isArray(mp?.data)) {
          normalized = mp.data as MenuProfile[];
        }
        if (mounted) setMenuProfiles(normalized);
      } catch {
        if (mounted) setMenuProfiles([]);
      }

      try {
        const sp = await http('/suppliers?page=0&size=200').catch(() => null);
        let normalized: Supplier[] = [];
        if (Array.isArray(sp?.content)) {
          normalized = sp.content as Supplier[];
        } else if (Array.isArray(sp?.data?.content)) {
          normalized = sp.data.content as Supplier[];
        } else if (Array.isArray(sp)) {
          normalized = sp as Supplier[];
        }
        if (mounted) setSuppliers(normalized);
      } catch {
        if (mounted) setSuppliers([]);
      }
    }

    if (activeTab === 'configuration') {
      loadAux();
    }

    return () => {
      mounted = false;
    };
  }, [activeTab]);

  const configItems: ConfigItem[] = useMemo(() => {
    if (!configData) {
      return [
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
    }

    return [
      {
        key: 'openingHours',
        label: 'Opening Hours',
        value: Array.isArray(configData.openingHours) && configData.openingHours.length > 0
          ? configData.openingHours
              .map((o) => `${o.day ?? '-'}: ${o.open ?? '-'}–${o.close ?? '-'}`)
              .join(', ')
          : 'Not configured',
        configured:
          Array.isArray(configData.openingHours) && configData.openingHours.length > 0,
      },
      {
        key: 'menuProfileAssigned',
        label: 'Menu Profile',
        value: configData.menuProfileAssigned?.name || 'Not assigned',
        configured: !!configData.menuProfileAssigned,
      },
      {
        key: 'warehouseMappingConfigured',
        label: 'Warehouse Mapping',
        value: configData.warehouseMappingConfigured?.description || 'Not configured',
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
    ];
  }, [configData]);

  function toggleSupplier(supplierId: string) {
    setSelectedSuppliers((prev) => {
      const next = new Set(prev);
      if (next.has(supplierId)) {
        next.delete(supplierId);
      } else {
        next.add(supplierId);
      }
      return next;
    });
  }

  async function handleAssignMenuProfile() {
    if (!id) {
      globalThis.alert('Missing franchise id');
      return;
    }

    if (!selectedMenuProfile) {
      globalThis.alert('Please choose a menu profile');
      return;
    }

    try {
      setLoading(true);
      const resp = await assignMenuProfile(id, selectedMenuProfile);

      if (resp && (resp.success === true || resp.data)) {
        globalThis.alert('Assign menu profile successful');
      } else {
        globalThis.alert('Assign menu profile completed');
      }

      setShowMenuDialog(false);
      await reloadDetail();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : JSON.stringify(err);
      globalThis.alert(`Assign failed: ${message}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleApproveSuppliers() {
    if (!id) {
      globalThis.alert('Missing franchise id');
      return;
    }

    const ids = Array.from(selectedSuppliers);
    if (ids.length === 0) {
      globalThis.alert('Pick at least one supplier');
      return;
    }

    try {
      setLoading(true);
      const resp = await approveSuppliers(id, ids);

      if (resp && (resp.success === true || resp.data)) {
        globalThis.alert('Approve suppliers successful');
      } else {
        globalThis.alert('Approve suppliers completed');
      }

      setShowSuppliersDialog(false);
      await reloadDetail();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : JSON.stringify(err);
      globalThis.alert(`Approve failed: ${message}`);
    } finally {
      setLoading(false);
    }
  }

  const menuProfileOptions = menuProfiles.length > 0 ? menuProfiles : FALLBACK_MENU_PROFILES;
  const supplierOptions = suppliers.length > 0 ? suppliers : FALLBACK_SUPPLIERS;

  const featureFlagItems: Array<{
    key: keyof FeatureFlags;
    label: string;
  }> = [
    { key: 'loyaltyEnabled', label: 'Loyalty Program' },
    { key: 'onlineOrderEnabled', label: 'Online Orders' },
    { key: 'deliveryEnabled', label: 'Delivery' },
  ];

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
                {franchise.franchiseName || '-'}
              </h1>
              <FranchiseStatusBadge
                status={franchise.status || 'UNKNOWN'}
                bordered
                className="px-3 py-1 text-sm"
              />
            </div>

            <p className="mt-1 text-sm text-gray-500">
              {franchise.franchiseCode || '-'} · {franchise.region || '-'} · Read-only view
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
                  { label: 'Franchise ID', value: franchise.franchiseId || '-' },
                  { label: 'Franchise Code', value: franchise.franchiseCode || '-' },
                  { label: 'Region', value: franchise.region || '-' },
                  { label: 'Timezone', value: franchise.timezone || '-' },
                  {
                    label: 'Onboarding Status',
                    value: franchise.onboardingStatus || '-',
                  },
                  {
                    label: 'Status',
                    value: (
                      <FranchiseStatusBadge status={franchise.status || 'UNKNOWN'} />
                    ),
                  },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg bg-gray-50 p-3">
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
              <p className="text-gray-700">{franchise.address || '-'}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 text-sm font-semibold text-gray-900">
                Feature Flags
              </h2>

              {featureFlagItems.map((flag) => {
                const enabled = Boolean(featureFlags[flag.key]);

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
                { label: 'Created At', value: franchise.createdAt || '-' },
                { label: 'Last Updated', value: franchise.updatedAt || '-' },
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
                {owner.name?.[0] ?? '-'}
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
              {franchise.owner || franchise.ownerId ? (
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
            Configuration details below. Use the dedicated config pages for edits.
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">Menu Profile</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {configData?.menuProfileAssigned?.name ?? 'Not assigned'}
                  </p>
                </div>
                <div>
                  <button
                    onClick={() => {
                      setSelectedMenuProfile(configData?.menuProfileAssigned?.id ?? '');
                      setShowMenuDialog(true);
                    }}
                    className="rounded border border-amber-200 bg-amber-50 px-3 py-1 text-sm text-amber-700"
                  >
                    Assign / Change
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-500">
                Assign a menu profile to control the product catalog sold at this franchise.
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">Allowed Suppliers</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {configData?.supplierList?.length
                      ? `${configData.supplierList.length} approved`
                      : 'No suppliers approved'}
                  </p>
                </div>
                <div>
                  <button
                    onClick={() => {
                      setSelectedSuppliers(
                        new Set((configData?.supplierList ?? []).map((s) => s.id))
                      );
                      setShowSuppliersDialog(true);
                    }}
                    className="rounded border border-amber-200 bg-amber-50 px-3 py-1 text-sm text-amber-700"
                  >
                    Approve
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-500">
                Approve which suppliers this franchise may purchase from.
              </p>
            </div>
          </div>

          {configLoading && (
            <div className="text-sm text-gray-600">Loading configuration…</div>
          )}

          {configError && <div className="text-sm text-red-600">{configError}</div>}

          <Dialog open={showMenuDialog} onOpenChange={setShowMenuDialog}>
            <DialogContent className="w-full max-w-md">
              <DialogHeader className="">
                <DialogTitle className="">Assign Menu Profile</DialogTitle>
                <DialogDescription className="">
                  Select a menu profile to assign to this franchise.
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4">
                <label htmlFor="franchise-display" className="text-xs text-gray-500">Franchise</label>
                <div id="franchise-display" className="mt-1 rounded bg-gray-50 p-3">
                  {franchise.franchiseName || '-'}
                </div>

                <label htmlFor="menu-profile-select" className="mt-3 block text-xs text-gray-500">
                  New Menu Profile
                </label>
                <select
                  id="menu-profile-select"
                  value={selectedMenuProfile}
                  onChange={(e) => setSelectedMenuProfile(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-2"
                >
                  <option value="">-- choose --</option>
                  {menuProfileOptions.map((mp) => (
                    <option key={mp.id} value={mp.id}>
                      {mp.name || mp.id}
                    </option>
                  ))}
                </select>
              </div>

              <DialogFooter className="">
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowMenuDialog(false)}
                    className="rounded border px-3 py-1"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAssignMenuProfile}
                    className="rounded bg-amber-600 px-3 py-1 text-white"
                  >
                    Assign
                  </button>
                </div>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={showSuppliersDialog} onOpenChange={setShowSuppliersDialog}>
            <DialogContent className="w-full max-w-md">
              <DialogHeader className="">
                <DialogTitle className="">Approve Suppliers</DialogTitle>
                <DialogDescription className="">
                  Select suppliers to approve for this franchise.
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4 max-h-60 overflow-auto">
                {supplierOptions.map((s) => (
                  <label key={s.id} className="flex items-center gap-3 border-b p-2">
                    <input
                      type="checkbox"
                      checked={selectedSuppliers.has(s.id)}
                      onChange={() => toggleSupplier(s.id)}
                      aria-label={`Select supplier ${s.name || s.companyName || s.title || s.id}`}
                    />
                    <div>
                      <div className="text-sm font-medium">
                        {s.name || s.companyName || s.title || '-'}
                      </div>
                      <div className="text-xs text-gray-500">{s.code || s.id}</div>
                    </div>
                  </label>
                ))}
              </div>

              <DialogFooter className="">
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowSuppliersDialog(false)}
                    className="rounded border px-3 py-1"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleApproveSuppliers}
                    className="rounded bg-amber-600 px-3 py-1 text-white"
                  >
                    Approve
                  </button>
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
                    <p className="text-sm font-medium text-gray-900">{item.label}</p>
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