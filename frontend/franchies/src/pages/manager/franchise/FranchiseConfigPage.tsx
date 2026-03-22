import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getManagerFranchises } from '../../../services/franchiseService';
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

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Failed to load franchises';
}

export function FranchiseConfigPage() {
  const navigate = useNavigate();

  const [franchises, setFranchises] = useState<FranchiseItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedFranchise, setSelectedFranchise] = useState<FranchiseItem | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);

  const totalItems = 5;
  const doneItems = 0;
  const readinessPct = 0;

  const CARDS = [
    {
      icon: Clock,
      label: 'Opening Hours',
      desc: 'Configure store operating hours',
      configured: false,
      path: '/manager/opening-hours',
      cta: 'Edit Hours',
    },
    {
      icon: Package,
      label: 'Menu Profile',
      desc: 'Manage menu items and pricing',
      configured: false,
      path: '/manager/franchise-config',
      cta: 'View Profile',
    },
    {
      icon: Settings,
      label: 'Warehouse Mapping',
      desc: 'Map warehouse inventory',
      configured: false,
      path: '/manager/franchise-config',
      cta: 'View Mapping',
    },
    {
      icon: ShieldCheck,
      label: 'Supplier List',
      desc: 'Manage approved suppliers',
      configured: false,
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
        // Fix: API returns { data: { content: [...] } }, not just array
        const list = resp?.data?.content ?? resp?.content ?? resp?.data ?? resp;

        if (mounted && Array.isArray(list)) {
          setFranchises(list as FranchiseItem[]);
          if (list.length > 0) {
            setSelectedFranchise(list[0] as FranchiseItem);
          }
        } else if (mounted) {
          setFranchises([]);
          setSelectedFranchise(null);
        }
      } catch (err: unknown) {
        if (mounted) {
          const errMsg = err instanceof Error ? err.message : 'Failed to load franchises';
          setError(errMsg);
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
          Manage operational configuration and readiness for your franchises
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <h3 className="font-semibold text-gray-900 mb-2">Your Franchises</h3>

        {loading && <p className="text-sm text-gray-600">Loading…</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        {!loading && franchises.length === 0 && (
          <p className="text-sm text-gray-600">
            No franchises found.
          </p>
        )}

        {franchises.length > 0 && selectedFranchise && (
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="w-full p-4 border rounded-lg bg-white hover:bg-gray-50 text-left transition-colors"
            >
              <div className="font-medium text-gray-900">
                {selectedFranchise.franchiseName || selectedFranchise.franchiseCode}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {selectedFranchise.franchiseCode} · {selectedFranchise.region || '—'}
              </div>
            </button>

            {showDropdown && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border rounded-lg shadow-lg z-10">
                {franchises.map((f) => (
                  <button
                    key={f.franchiseId || f.franchiseCode}
                    onClick={() => {
                      setSelectedFranchise(f);
                      setShowDropdown(false);
                    }}
                    className={`w-full text-left p-3 border-b last:border-b-0 hover:bg-amber-50 transition-colors ${
                      selectedFranchise.franchiseId === f.franchiseId ||
                      selectedFranchise.franchiseCode === f.franchiseCode
                        ? 'bg-amber-100'
                        : ''
                    }`}
                  >
                    <div className="font-medium text-gray-900 text-sm">
                      {f.franchiseName || f.franchiseCode}
                    </div>
                    <div className="text-xs text-gray-500">
                      {f.franchiseCode} · {f.region || '—'}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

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
              onClick={() => {
                const href = selectedFranchise
                  ? `${card.path}?id=${selectedFranchise.franchiseId || selectedFranchise.franchiseCode}`
                  : card.path;
                navigate(href);
              }}
              className="mt-4 w-full flex items-center justify-center gap-2 py-2 text-sm font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors"
            >
              {card.cta} <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
