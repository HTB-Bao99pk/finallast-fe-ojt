import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Search, Building2, Eye, Globe, MapPin, ChevronUp, ChevronDown, Settings } from 'lucide-react';

// ── Types & Mock Data (read-only for Manager role) ────────────────────────────
type FranchiseStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING' | 'INACTIVE';
type OnboardingStatus = 'COMPLETE' | 'IN_PROGRESS' | 'NOT_STARTED';

interface Franchise {
  franchiseId: string; franchiseCode: string; franchiseName: string;
  region: string; timezone: string; address: string;
  status: FranchiseStatus; onboardingStatus: OnboardingStatus;
  createdAt: string; updatedAt: string;
}

const MOCK: Franchise[] = [
  { franchiseId: 'fr-001', franchiseCode: 'CC-HN-001', franchiseName: 'Capital Coffee Hoàn Kiếm', region: 'North', timezone: 'Asia/Ho_Chi_Minh', address: '12 Lý Thái Tổ, Hoàn Kiếm, Hà Nội', status: 'ACTIVE', onboardingStatus: 'COMPLETE', createdAt: '2025-01-10', updatedAt: '2026-02-28' },
  { franchiseId: 'fr-002', franchiseCode: 'CC-HN-002', franchiseName: 'Capital Coffee Đống Đa', region: 'North', timezone: 'Asia/Ho_Chi_Minh', address: '88 Nguyễn Thái Học, Đống Đa, Hà Nội', status: 'ACTIVE', onboardingStatus: 'COMPLETE', createdAt: '2025-02-15', updatedAt: '2026-03-01' },
  { franchiseId: 'fr-003', franchiseCode: 'CC-HCM-001', franchiseName: 'Capital Coffee District 1', region: 'South', timezone: 'Asia/Ho_Chi_Minh', address: '56 Lê Lợi, Q1, TP. Hồ Chí Minh', status: 'PENDING', onboardingStatus: 'IN_PROGRESS', createdAt: '2026-01-20', updatedAt: '2026-03-05' },
  { franchiseId: 'fr-004', franchiseCode: 'CC-HCM-002', franchiseName: 'Capital Coffee District 7', region: 'South', timezone: 'Asia/Ho_Chi_Minh', address: '200 Nguyễn Văn Linh, Q7, TP. Hồ Chí Minh', status: 'ACTIVE', onboardingStatus: 'COMPLETE', createdAt: '2025-05-10', updatedAt: '2026-02-20' },
  { franchiseId: 'fr-005', franchiseCode: 'CC-DN-001', franchiseName: 'Capital Coffee Đà Nẵng', region: 'Central', timezone: 'Asia/Ho_Chi_Minh', address: '15 Bạch Đằng, Hải Châu, Đà Nẵng', status: 'SUSPENDED', onboardingStatus: 'COMPLETE', createdAt: '2024-11-01', updatedAt: '2026-01-15' },
  { franchiseId: 'fr-007', franchiseCode: 'CC-HP-001', franchiseName: 'Capital Coffee Hải Phòng', region: 'North', timezone: 'Asia/Ho_Chi_Minh', address: '30 Điện Biên Phủ, Hải Phòng', status: 'ACTIVE', onboardingStatus: 'COMPLETE', createdAt: '2025-03-22', updatedAt: '2026-03-07' },
  { franchiseId: 'fr-008', franchiseCode: 'CC-BD-001', franchiseName: 'Capital Coffee Bình Dương', region: 'South', timezone: 'Asia/Ho_Chi_Minh', address: '45 Đại Lộ Bình Dương, Bình Dương', status: 'PENDING', onboardingStatus: 'IN_PROGRESS', createdAt: '2026-02-10', updatedAt: '2026-03-09' },
  { franchiseId: 'fr-009', franchiseCode: 'CC-HUE-001', franchiseName: 'Capital Coffee Huế', region: 'Central', timezone: 'Asia/Ho_Chi_Minh', address: '10 Lê Lợi, Phú Xuân, Huế', status: 'ACTIVE', onboardingStatus: 'COMPLETE', createdAt: '2025-07-01', updatedAt: '2026-02-10' },
];

const STATUS_CFG: Record<FranchiseStatus, { label: string; cls: string }> = {
  ACTIVE:    { label: 'Active',    cls: 'bg-green-100 text-green-700' },
  SUSPENDED: { label: 'Suspended', cls: 'bg-red-100 text-red-700' },
  PENDING:   { label: 'Pending',   cls: 'bg-yellow-100 text-yellow-700' },
  INACTIVE:  { label: 'Inactive',  cls: 'bg-gray-100 text-gray-600' },
};

const OB_CFG: Record<OnboardingStatus, { label: string; cls: string }> = {
  COMPLETE:    { label: 'Complete',    cls: 'bg-blue-100 text-blue-700' },
  IN_PROGRESS: { label: 'In Progress', cls: 'bg-amber-100 text-amber-700' },
  NOT_STARTED: { label: 'Not Started', cls: 'bg-gray-100 text-gray-500' },
};

type SortKey = 'franchiseCode' | 'franchiseName' | 'region' | 'status' | 'updatedAt';

export function FranchiseView() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FranchiseStatus | 'ALL'>('ALL');
  const [sortKey, setSortKey] = useState<SortKey>('updatedAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 7;

  const handleSort = (key: SortKey) => {
    if (key === sortKey) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const filtered = useMemo(() => {
    let list = [...MOCK];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(f => f.franchiseCode.toLowerCase().includes(q) || f.franchiseName.toLowerCase().includes(q));
    }
    if (statusFilter !== 'ALL') list = list.filter(f => f.status === statusFilter);
    list.sort((a, b) => {
      const av = a[sortKey]; const bv = b[sortKey];
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
    return list;
  }, [search, statusFilter, sortKey, sortDir]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const SortIcon = ({ col }: { col: SortKey }) => (
    col === sortKey
      ? (sortDir === 'asc' ? <ChevronUp className="w-3 h-3 text-amber-600" /> : <ChevronDown className="w-3 h-3 text-amber-600" />)
      : <ChevronUp className="w-3 h-3 opacity-20" />
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Franchise Directory</h1>
        <p className="text-gray-600 mt-1">S14 – Browse all franchise stores (read-only view)</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {(['ALL', 'ACTIVE', 'PENDING', 'SUSPENDED'] as const).map(s => {
          const count = s === 'ALL' ? MOCK.length : MOCK.filter(f => f.status === s).length;
          const colorMap: Record<string, string> = { ALL: 'bg-gray-50 border-gray-200 text-gray-700', ACTIVE: 'bg-green-50 border-green-200 text-green-700', PENDING: 'bg-yellow-50 border-yellow-200 text-yellow-700', SUSPENDED: 'bg-red-50 border-red-200 text-red-700' };
          return (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`rounded-xl p-4 border text-left transition-all ${colorMap[s]} ${statusFilter === s ? 'ring-2 ring-amber-400' : ''}`}>
              <p className="text-2xl font-bold">{count}</p>
              <p className="text-sm font-medium mt-0.5">{s === 'ALL' ? 'Total' : s.charAt(0) + s.slice(1).toLowerCase()}</p>
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by name or code..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm" />
          </div>
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
            {(['ALL', 'ACTIVE', 'PENDING', 'SUSPENDED', 'INACTIVE'] as const).map(s => (
              <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${statusFilter === s ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {([
                  { key: 'franchiseCode' as SortKey, label: 'Code' },
                  { key: 'franchiseName' as SortKey, label: 'Name' },
                  { key: 'region' as SortKey, label: 'Region' },
                  { key: 'status' as SortKey, label: 'Status' },
                  { key: 'updatedAt' as SortKey, label: 'Updated At' },
                ]).map(col => (
                  <th key={col.key} onClick={() => handleSort(col.key)} className="text-left py-3 px-4 text-gray-600 font-medium cursor-pointer hover:text-amber-700 select-none">
                    <span className="flex items-center gap-1">{col.label} <SortIcon col={col.key} /></span>
                  </th>
                ))}
                <th className="text-left py-3 px-4 text-gray-600 font-medium">Onboarding</th>
                <th className="text-center py-3 px-4 text-gray-600 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.map(f => {
                const sc = STATUS_CFG[f.status];
                const oc = OB_CFG[f.onboardingStatus];
                return (
                  <tr key={f.franchiseId} className="border-b border-gray-100 hover:bg-amber-50 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs text-gray-700 font-medium">{f.franchiseCode}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-gray-900">{f.franchiseName}</p>
                      <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" />{f.address}</p>
                    </td>
                    <td className="py-3 px-4"><span className="flex items-center gap-1 text-gray-600"><Globe className="w-3 h-3" />{f.region}</span></td>
                    <td className="py-3 px-4"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${sc.cls}`}>{sc.label}</span></td>
                    <td className="py-3 px-4 text-gray-500 text-xs">{f.updatedAt}</td>
                    <td className="py-3 px-4"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${oc.cls}`}>{oc.label}</span></td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => navigate(`/manager/franchise-detail?id=${f.franchiseId}`)} title="View Detail" className="p-1.5 hover:bg-gray-100 rounded-lg">
                          <Eye className="w-4 h-4 text-gray-500" />
                        </button>
                        <button onClick={() => navigate(`/manager/franchise-config`)} title="View Config" className="p-1.5 hover:bg-amber-50 rounded-lg">
                          <Settings className="w-4 h-4 text-amber-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paged.length === 0 && (
                <tr><td colSpan={7} className="py-12 text-center">
                  <Building2 className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                  <p className="text-gray-500">No franchises found.</p>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-sm text-gray-500">Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}</p>
            <div className="flex gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50">Prev</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                <button key={n} onClick={() => setPage(n)}
                  className={`px-3 py-1.5 text-sm rounded-lg ${page === n ? 'bg-amber-600 text-white' : 'border border-gray-200 hover:bg-gray-50'}`}>{n}</button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
