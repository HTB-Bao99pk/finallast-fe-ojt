import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getManagerFranchises } from '../../../features/franchise/api/franchiseApi';
import {
  Settings,
  Clock,
  Package,
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  ArrowUpRight,
} from 'lucide-react';

type FranchiseItem = {
  franchiseId?: string;
  franchiseCode?: string;
  franchiseName?: string;
  region?: string;
};

const MY_FRANCHISE: FranchiseItem = {
  franchiseCode: 'CC-HN-001',
  franchiseName: 'Capital Coffee Hoàn Kiếm',
  region: 'North',
};

const CONFIG_STATUS = {
  openingHours: {
    configured: true,
    detail: 'Mon–Sun, 07:00–22:00 (Sun: 08:00–21:00)',
  },
  menuProfile: {
    configured: true,
    detail: 'Standard Menu v3.2 (2026) — 48 items',
  },
  warehouseMapping: {
    configured: true,
    detail: 'Hanoi Central Warehouse (WH-HN-01)',
  },
  supplierList: {
    configured: true,
    detail: '3 active suppliers approved',
  },
  featureFlags: {
    configured: true,
    detail: 'Loyalty ON · Online Orders ON · Delivery OFF',
  },
  contract: {
    configured: true,
    detail: 'CTR-2025-001 · Active · Expires 2027-01-09',
  },
};

const READINESS_ITEMS = [
  { id: 'hours', label: 'Opening Hours', done: CONFIG_STATUS.openingHours.configured },
  { id: 'menu', label: 'Menu Profile', done: CONFIG_STATUS.menuProfile.configured },
  { id: 'wh', label: 'Warehouse Mapping', done: CONFIG_STATUS.warehouseMapping.configured },
  { id: 'supplier', label: 'Supplier List', done: CONFIG_STATUS.supplierList.configured },
  { id: 'contract', label: 'Active Contract', done: CONFIG_STATUS.contract.configured },
];

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Failed to load franchises';
}

export function FranchiseConfigPage() {
  const navigate = useNavigate();

  const [franchises, setFranchises] = useState<FranchiseItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const totalItems = READINESS_ITEMS.length;
  const doneItems = READINESS_ITEMS.filter((i) => i.done).length;
  const readinessPct = Math.round((doneItems / totalItems) * 100);

  const CARDS = [
    {
      icon: Clock,
      label: 'Opening Hours',
      desc: CONFIG_STATUS.openingHours.detail,
      configured: CONFIG_STATUS.openingHours.configured,
      path: '/manager/opening-hours',
      cta: 'Edit Hours',
    },
    {
      icon: Package,
      label: 'Menu Profile',
      desc: CONFIG_STATUS.menuProfile.detail,
      configured: CONFIG_STATUS.menuProfile.configured,
      path: '/manager/franchise-config',
      cta: 'View Profile',
    },
    {
      icon: Settings,
      label: 'Warehouse Mapping',
      desc: CONFIG_STATUS.warehouseMapping.detail,
      configured: CONFIG_STATUS.warehouseMapping.configured,
      path: '/manager/franchise-config',
      cta: 'View Mapping',
    },
    {
      icon: ShieldCheck,
      label: 'Supplier List',
      desc: CONFIG_STATUS.supplierList.detail,
      configured: CONFIG_STATUS.supplierList.configured,
      path: '/manager/supplier-request',
      cta: 'Manage Suppliers',
    },
  ];

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError('');

      try {
        const resp = await getManagerFranchises();
        const list = resp?.data ?? resp;

        if (mounted && Array.isArray(list)) {
          setFranchises(list as FranchiseItem[]);
        }
      } catch (err: unknown) {
        if (mounted) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Franchise Configuration</h1>
        <p className="text-gray-600 mt-1">
          S29 – Operational readiness overview for{' '}
          <strong>{MY_FRANCHISE.franchiseName}</strong>
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <h3 className="font-semibold text-gray-900 mb-2">Your Franchises</h3>

        {loading && <p className="text-sm text-gray-600">Loading…</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        {!loading && franchises.length === 0 && (
          <p className="text-sm text-gray-600">
            No franchises found. Showing single franchise for demo.
          </p>
        )}

        <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
          {(franchises.length > 0 ? franchises : [MY_FRANCHISE]).map((f) => (
            <div
              key={f.franchiseId || f.franchiseCode}
              className="p-3 border rounded-lg flex items-center justify-between"
            >
              <div>
                <div className="font-medium text-gray-900">
                  {f.franchiseName || f.franchiseCode}
                </div>
                <div className="text-xs text-gray-500">
                  {f.franchiseCode} · {f.region}
                </div>
              </div>

              <div>
                <button
                  onClick={() =>
                    navigate(`/manager/opening-hours?id=${f.franchiseId || f.franchiseCode}`)
                  }
                  className="px-3 py-1 rounded bg-amber-50 text-amber-700 border border-amber-200 text-sm"
                >
                  Configure
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        className={`rounded-2xl p-6 ${
          readinessPct === 100
            ? 'bg-green-50 border border-green-200'
            : 'bg-amber-50 border border-amber-200'
        }`}
      >
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="font-semibold text-gray-900 text-lg">Operational Readiness</p>
            <p className="text-sm text-gray-600 mt-0.5">
              {doneItems} of {totalItems} items configured
            </p>
          </div>

          <span
            className={`text-3xl font-bold ${
              readinessPct === 100 ? 'text-green-600' : 'text-amber-600'
            }`}
          >
            {readinessPct}%
          </span>
        </div>

        <div className="h-3 bg-white rounded-full overflow-hidden border border-gray-200">
          <div
            className={`h-full rounded-full transition-all ${
              readinessPct === 100 ? 'bg-green-500' : 'bg-amber-400'
            }`}
            style={{ width: `${readinessPct}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {READINESS_ITEMS.map((item) => (
            <div
              key={item.id}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                item.done ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}
            >
              {item.done ? (
                <CheckCircle className="w-3 h-3" />
              ) : (
                <AlertTriangle className="w-3 h-3" />
              )}
              {item.label}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CARDS.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex flex-col"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                  <card.icon className="w-5 h-5 text-amber-600" />
                </div>

                <div>
                  <p className="font-semibold text-gray-900">{card.label}</p>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      card.configured
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {card.configured ? '✓ Configured' : 'Not Configured'}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-500 flex-1">{card.desc}</p>

            <button
              onClick={() => navigate(card.path)}
              className="mt-4 w-full flex items-center justify-center gap-2 py-2 text-sm font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors"
            >
              {card.cta} <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-3">Active Contract</h2>
        <p className="text-sm text-gray-700">{CONFIG_STATUS.contract.detail}</p>

        <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
          {[
            { label: 'Franchise', value: MY_FRANCHISE.franchiseCode },
            { label: 'Region', value: MY_FRANCHISE.region },
            { label: 'Royalty Rate', value: '5.5%' },
          ].map((item) => (
            <div key={item.label} className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500 mb-0.5">{item.label}</p>
              <p className="font-semibold text-gray-900">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}