import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  activateFranchise,
  deactivateFranchise,
  getFranchiseDetail,
} from '../../../services/franchiseService';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  Building2,
  CheckCircle,
  Clock,
  Edit2,
  FileText,
  Globe,
  MapPin,
  Plus,
  Power,
  RefreshCw,
  Shield,
  X,
} from 'lucide-react';
import {
  FranchiseStatusBadge,
  normalizeFranchiseStatus,
} from '../../../components/franchise/FranchiseBadges';

const DEFAULT_FRANCHISE = {
  franchiseId: '',
  franchiseCode: '',
  franchiseName: '',
  address: '',
  region: '',
  timezone: '',
  status: '',
  onboardingStatus: '',
  featureFlags: {},
};

const OWNERSHIP_HISTORY: any[] = [];
const CONTRACTS: any[] = [];
const AUDIT: any[] = [];

function EditIdentityDrawer({ franchise, onClose }) {
  const [form, setForm] = useState({
    name: franchise.franchiseName,
    address: franchise.address,
    region: franchise.region,
    timezone: franchise.timezone,
  });
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleChange = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setDirty(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900">Edit Franchise Identity</h2>
          <button onClick={onClose}>
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {saved ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <CheckCircle className="mb-3 h-12 w-12 text-green-500" />
            <p className="text-lg font-semibold text-gray-900">Changes Saved</p>
            <button
              onClick={onClose}
              className="mt-6 rounded-lg bg-amber-600 px-6 py-2 font-medium text-white"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                <Shield className="h-4 w-4 flex-shrink-0" />
                Franchise Code and Status are read-only.
              </div>

              {[
                { label: 'Franchise Code', value: franchise.franchiseCode },
                { label: 'Status', value: franchise.status },
              ].map((field) => (
                <div key={field.label}>
                  <p className="mb-1 text-xs font-medium text-gray-500">{field.label}</p>
                  <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-500">
                    {field.value}
                  </div>
                </div>
              ))}

              {[
                { id: 'edit-name', label: 'Franchise Name', field: 'name', value: form.name },
                {
                  id: 'edit-address',
                  label: 'Address',
                  field: 'address',
                  value: form.address,
                },
              ].map((field) => (
                <div key={field.field}>
                  <label
                    htmlFor={field.id}
                    className="mb-1 block text-xs font-medium text-gray-700"
                  >
                    {field.label}
                  </label>
                  <input
                    id={field.id}
                    type="text"
                    value={field.value}
                    onChange={(event) => handleChange(field.field, event.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              ))}

              <div>
                <label
                  htmlFor="edit-region"
                  className="mb-1 block text-xs font-medium text-gray-700"
                >
                  Region
                </label>
                <select
                  id="edit-region"
                  value={form.region}
                  onChange={(event) => handleChange('region', event.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {['North', 'Central', 'South'].map((region) => (
                    <option key={region}>{region}</option>
                  ))}
                </select>
              </div>

              {dirty && (
                <div className="flex items-center gap-2 rounded-lg bg-yellow-50 p-3 text-xs text-yellow-800">
                  <AlertTriangle className="h-4 w-4" />
                  You have unsaved changes.
                </div>
              )}
            </div>

            <div className="flex gap-3 border-t border-gray-100 p-6">
              <button
                onClick={onClose}
                className="flex-1 rounded-lg border border-gray-200 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => setSaved(true)}
                className="flex-1 rounded-lg bg-amber-600 py-2.5 text-sm font-medium text-white hover:bg-amber-700"
              >
                Save Changes
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function AssignOwnerModal({ onClose, action }) {
  const [form, setForm] = useState({
    ownerId: '',
    role: 'Franchise Owner',
    effectiveDate: '',
  });
  const [saved, setSaved] = useState(false);

  if (saved) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
        <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-xl">
          <CheckCircle className="mx-auto mb-3 h-12 w-12 text-green-500" />
          <p className="font-semibold text-gray-900">
            Owner {action === 'assign' ? 'Assigned' : 'Changed'}
          </p>
          <button
            onClick={onClose}
            className="mt-4 rounded-lg bg-amber-600 px-6 py-2 font-medium text-white"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900">
            {action === 'assign' ? 'Assign' : 'Change'} Franchise Owner
          </h2>
          <button onClick={onClose}>
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div>
            <label htmlFor="ao-owner" className="mb-1 block text-sm font-medium text-gray-700">
              Owner ID
            </label>
            <input
              id="ao-owner"
              type="text"
              value={form.ownerId}
              onChange={(event) =>
                setForm((current) => ({ ...current, ownerId: event.target.value }))
              }
              placeholder="user-XXX"
              className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label htmlFor="ao-role" className="mb-1 block text-sm font-medium text-gray-700">
              Role
            </label>
            <select
              id="ao-role"
              value={form.role}
              onChange={(event) =>
                setForm((current) => ({ ...current, role: event.target.value }))
              }
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option>Franchise Owner</option>
              <option>Franchise Manager</option>
            </select>
          </div>

          <div>
            <label htmlFor="ao-date" className="mb-1 block text-sm font-medium text-gray-700">
              Effective Date
            </label>
            <input
              id="ao-date"
              type="date"
              value={form.effectiveDate}
              onChange={(event) =>
                setForm((current) => ({ ...current, effectiveDate: event.target.value }))
              }
              className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        <div className="flex gap-3 px-6 pb-6 pt-0">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-gray-200 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={() => setSaved(true)}
            className="flex-1 rounded-lg bg-amber-600 py-2.5 text-sm font-medium text-white hover:bg-amber-700"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

export function FranchiseDetail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const id = searchParams.get('id') ?? 'fr-001';
  const rawTab = searchParams.get('tab');
  const initialTab =
    rawTab === 'ownership' || rawTab === 'contracts' || rawTab === 'audit'
      ? rawTab
      : 'overview';

  const [franchise, setFranchise] = useState(DEFAULT_FRANCHISE);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [showEdit, setShowEdit] = useState(false);
  const [showAssignOwner, setShowAssignOwner] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState('');

  const normalizedFranchiseStatus = normalizeFranchiseStatus(franchise.status);

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'ownership', label: 'Ownership' },
    { key: 'contracts', label: 'Contracts' },
    { key: 'audit', label: 'Audit History' },
  ];

  useEffect(() => {
    let mounted = true;

    async function loadDetail() {
      setLoading(true);
      setError('');

      try {
        const response = await getFranchiseDetail(id);
        const payload = response?.data ?? response;

        if (mounted && payload) {
          setFranchise(payload);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to load franchise detail';
        if (mounted) {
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

  async function handleActivate() {
    if (actionLoading) return;

    setActionLoading(true);
    setActionMsg('');

    try {
      const response = await activateFranchise(id);
      if (response?.success === true) {
        setActionMsg('Activate successful');
        setFranchise((current) => ({ ...current, status: 'ACTIVE' }));
      } else {
        setActionMsg('Activate failed');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Activate failed';
      setActionMsg(message);
    } finally {
      setActionLoading(false);
      setTimeout(() => setActionMsg(''), 3000);
    }
  }

  async function handleDeactivate() {
    if (actionLoading) return;

    setActionLoading(true);
    setActionMsg('');

    try {
      const response = await deactivateFranchise(id);
      if (response?.success === true) {
        setActionMsg('Deactivate successful');
        setFranchise((current) => ({ ...current, status: 'INACTIVE' }));
      } else {
        setActionMsg('Deactivate failed');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Deactivate failed';
      setActionMsg(message);
    } finally {
      setActionLoading(false);
      setTimeout(() => setActionMsg(''), 3000);
    }
  }

  return (
    <div className="space-y-6">
      {loading && <div className="p-3 text-sm text-gray-600">Loading franchise details...</div>}
      {error && <div className="p-3 text-sm text-red-600">{error}</div>}
      {actionMsg && <div className="p-3 text-sm text-green-700">{actionMsg}</div>}

      <div>
        <button
          onClick={() => navigate('/admin/franchises')}
          className="mb-4 flex items-center gap-1 text-sm text-gray-500 transition-colors hover:text-amber-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Franchise List
        </button>

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-amber-100 p-3">
              <Building2 className="h-8 w-8 text-amber-600" />
            </div>

            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-900">
                  {franchise.franchiseName}
                </h1>
                <FranchiseStatusBadge
                  status={franchise.status}
                  className="px-3 py-1 text-xs font-semibold"
                />
              </div>
              <p className="mt-0.5 font-mono text-sm text-gray-500">
                {franchise.franchiseCode}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowEdit(true)}
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              <Edit2 className="h-4 w-4" />
              Edit
            </button>

            {normalizedFranchiseStatus !== 'ACTIVE' && (
              <button
                onClick={handleActivate}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-white ${
                  actionLoading ? 'bg-green-400' : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                <Power className="h-4 w-4" />
                {actionLoading ? 'Processing...' : 'Activate'}
              </button>
            )}

            {normalizedFranchiseStatus === 'ACTIVE' && (
              <button
                onClick={handleDeactivate}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-white ${
                  actionLoading ? 'bg-red-400' : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                <Ban className="h-4 w-4" />
                {actionLoading ? 'Processing...' : 'Deactivate'}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="border-b border-gray-200">
        <nav className="-mb-px flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`border-b-2 px-5 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'border-amber-600 text-amber-700'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 font-semibold text-gray-900">Identity</h3>
            <dl className="space-y-3">
              {[
                { icon: Shield, label: 'Franchise ID', value: franchise.franchiseId },
                { icon: Building2, label: 'Code', value: franchise.franchiseCode },
                { icon: MapPin, label: 'Address', value: franchise.address },
                { icon: Globe, label: 'Region', value: franchise.region },
                { icon: Clock, label: 'Timezone', value: franchise.timezone },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3">
                  <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">{label}</p>
                    <p className="text-sm font-medium text-gray-900">{value}</p>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="mb-4 font-semibold text-gray-900">Feature Flags</h3>
              <div className="space-y-2">
                {Object.entries(franchise.featureFlags ?? {}).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between py-1.5">
                    <span className="text-sm capitalize text-gray-700">
                      {key.replaceAll(/([A-Z])/g, ' $1')}
                    </span>
                    <span
                      className={`flex h-5 w-8 items-center justify-end rounded-full px-1 ${
                        value ? 'bg-amber-500' : 'bg-gray-300'
                      }`}
                    >
                      <span className="h-3.5 w-3.5 rounded-full bg-white shadow" />
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="mb-3 font-semibold text-gray-900">Timestamps</h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Created</dt>
                  <dd className="font-medium text-gray-900">{franchise.createdAt}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Last Updated</dt>
                  <dd className="font-medium text-gray-900">{franchise.updatedAt}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Onboarding</dt>
                  <dd>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
                      {franchise.onboardingStatus}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ownership' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Current Owner</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowAssignOwner('assign')}
                  className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Assign Owner
                </button>
                <button
                  onClick={() => setShowAssignOwner('change')}
                  className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs text-white hover:bg-amber-700"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Change Owner
                </button>
              </div>
            </div>

            {OWNERSHIP_HISTORY.filter((owner) => owner.status === 'ACTIVE').map((owner) => (
              <div
                key={owner.ownerId}
                className="flex items-center gap-4 rounded-lg border border-amber-100 bg-amber-50 p-4"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-600 font-bold text-white">
                  {owner.name
                    .split(' ')
                    .map((part) => part[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{owner.name}</p>
                  <p className="text-sm text-gray-500">{owner.email}</p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {owner.role} - Since {owner.startDate}
                  </p>
                </div>
                <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                  Active
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 font-semibold text-gray-900">Ownership History</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {['Owner', 'Email', 'Role', 'Start Date', 'Status'].map((header) => (
                    <th
                      key={header}
                      className="px-3 py-2 text-left text-xs font-medium text-gray-500"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {OWNERSHIP_HISTORY.map((owner) => (
                  <tr
                    key={owner.ownerId}
                    className="border-b border-gray-50 hover:bg-gray-50"
                  >
                    <td className="px-3 py-2.5 font-medium text-gray-900">{owner.name}</td>
                    <td className="px-3 py-2.5 text-gray-600">{owner.email}</td>
                    <td className="px-3 py-2.5 text-gray-600">{owner.role}</td>
                    <td className="px-3 py-2.5 text-gray-600">{owner.startDate}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          owner.status === 'ACTIVE'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {owner.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'contracts' && (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900">Contracts</h3>
            <Link
              to="/admin/contracts"
              className="flex items-center gap-1 text-sm font-medium text-amber-600 hover:text-amber-700"
            >
              <FileText className="h-4 w-4" />
              View All Contracts
            </Link>
          </div>

          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {[
                  'Contract #',
                  'Status',
                  'Start Date',
                  'End Date',
                  'Royalty Rate',
                  'Actions',
                ].map((header) => (
                  <th
                    key={header}
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CONTRACTS.map((contract) => (
                <tr
                  key={contract.contractId}
                  className="border-b border-gray-50 hover:bg-gray-50"
                >
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {contract.contractNumber}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        contract.status === 'ACTIVE'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {contract.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{contract.startDate}</td>
                  <td className="px-4 py-3 text-gray-600">{contract.endDate}</td>
                  <td className="px-4 py-3 text-gray-600">{contract.royaltyRate}%</td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/admin/contract-detail?id=${contract.contractId}`}
                      className="text-xs text-amber-600 hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 font-semibold text-gray-900">Audit History</h3>
          <div className="space-y-3">
            {AUDIT.map((entry, index) => (
              <div key={entry.timestamp} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="mt-1 h-3 w-3 flex-shrink-0 rounded-full bg-amber-500" />
                  {index < AUDIT.length - 1 && <div className="mt-1 w-px flex-1 bg-gray-200" />}
                </div>
                <div className="pb-4">
                  <p className="text-xs text-gray-500">
                    {entry.timestamp} - {entry.actor}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-gray-900">
                    {entry.action.replaceAll('_', ' ')}
                  </p>
                  <p className="text-sm text-gray-600">{entry.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showEdit && (
        <EditIdentityDrawer franchise={franchise} onClose={() => setShowEdit(false)} />
      )}
      {showAssignOwner && (
        <AssignOwnerModal
          action={showAssignOwner}
          onClose={() => setShowAssignOwner(null)}
        />
      )}
    </div>
  );
}
