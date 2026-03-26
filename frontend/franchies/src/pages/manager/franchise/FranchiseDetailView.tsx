import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Building2, Clock, MapPin, Users } from 'lucide-react';
import franchiseService from '@/services/franchiseService';
import { FranchiseStatusBadge } from '@/components/franchise/FranchiseBadges';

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

export function FranchiseDetailView() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id') ?? '';

  const [franchise, setFranchise] = useState<Franchise>(EMPTY_FRANCHISE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'ownership'>('overview');

  const owner: Owner = franchise.owner ?? {};
  const featureFlags: FeatureFlags = franchise.featureFlags ?? {};

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'ownership', label: 'Ownership' },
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
        const response = await franchiseService.getById(id);
        const payload = (response?.data ?? response) as Franchise | null;

        if (mounted && payload) {
          setFranchise({
            ...EMPTY_FRANCHISE,
            ...payload,
            owner: payload.owner ?? null,
            featureFlags: payload.featureFlags ?? EMPTY_FRANCHISE.featureFlags,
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
      const response = await franchiseService.getById(id);
      const payload = (response?.data ?? response) as Franchise | null;

      if (payload) {
        setFranchise({
          ...EMPTY_FRANCHISE,
          ...payload,
          owner: payload.owner ?? null,
          featureFlags: payload.featureFlags ?? EMPTY_FRANCHISE.featureFlags,
        });
      }
    } catch {
      // ignore refresh failures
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
      const response = await franchiseService.suspend(id);

      if (response && (response.success === true || response.message || response.data)) {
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
      const response = await franchiseService.changeOwner(id, payload);

      if (response && (response.success === true || response.message || response.data)) {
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
      const response = await franchiseService.attachOwner(id, payload);

      if (response && (response.success === true || response.message || response.data)) {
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

  const featureFlagItems: Array<{ key: keyof FeatureFlags; label: string }> = [
    { key: 'loyaltyEnabled', label: 'Loyalty Program' },
    { key: 'onlineOrderEnabled', label: 'Online Orders' },
    { key: 'deliveryEnabled', label: 'Delivery' },
  ];

  return (
    <div className="space-y-6">
      {loading && <div className="p-3 text-sm text-gray-600">Loading franchise details...</div>}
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
              {franchise.franchiseCode || '-'} - {franchise.region || '-'} - Manager View
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-500">
          Manager View
        </div>
      </div>

      <div className="flex gap-1 border-b border-gray-200">
        {tabs.map((tab) => (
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
                  { label: 'Onboarding Status', value: franchise.onboardingStatus || '-' },
                  {
                    label: 'Status',
                    value: <FranchiseStatusBadge status={franchise.status || 'UNKNOWN'} />,
                  },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg bg-gray-50 p-3">
                    <p className="mb-0.5 text-xs text-gray-500">{item.label}</p>
                    <div className="text-sm font-medium text-gray-900">{item.value}</div>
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
              <h2 className="mb-3 text-sm font-semibold text-gray-900">Feature Flags</h2>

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
                        enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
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
                  <span className="text-xs font-medium text-gray-900">{item.value}</span>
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
                <p className="text-lg font-semibold text-gray-900">{owner.name || '-'}</p>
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
                  Attach ownerId
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
