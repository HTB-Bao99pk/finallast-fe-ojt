import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import {
  Plus, Search, FileText, Eye, Power, RefreshCw, XOctagon,
  ChevronUp, ChevronDown, X, AlertTriangle, CheckCircle, Calendar,
} from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────
type ContractStatus = 'DRAFT' | 'ACTIVE' | 'EXPIRED' | 'TERMINATED' | 'PENDING_ACTIVATION';
type SortKey = 'contractNumber' | 'franchiseCode' | 'status' | 'startDate' | 'endDate' | 'createdAt';

interface Contract {
  contractId: string; contractNumber: string;
  franchiseId: string; franchiseCode: string; franchiseName: string;
  status: ContractStatus; startDate: string; endDate: string;
  royaltyRate: number; createdAt: string; createdBy: string;
}

// ── Mock Data ─────────────────────────────────────────────────────────────────
const MOCK: Contract[] = [
  { contractId: 'ct-001', contractNumber: 'CTR-2025-001', franchiseId: 'fr-001', franchiseCode: 'CC-HN-001', franchiseName: 'Capital Coffee Hoàn Kiếm', status: 'ACTIVE', startDate: '2025-01-10', endDate: '2027-01-09', royaltyRate: 5.5, createdAt: '2025-01-05', createdBy: 'admin@capitalcoffee.com' },
  { contractId: 'ct-002', contractNumber: 'CTR-2025-002', franchiseId: 'fr-002', franchiseCode: 'CC-HN-002', franchiseName: 'Capital Coffee Đống Đa', status: 'ACTIVE', startDate: '2025-02-15', endDate: '2027-02-14', royaltyRate: 5.5, createdAt: '2025-02-10', createdBy: 'admin@capitalcoffee.com' },
  { contractId: 'ct-003', contractNumber: 'CTR-2026-003', franchiseId: 'fr-003', franchiseCode: 'CC-HCM-001', franchiseName: 'Capital Coffee District 1', status: 'DRAFT', startDate: '2026-04-01', endDate: '2028-03-31', royaltyRate: 6.0, createdAt: '2026-03-01', createdBy: 'admin@capitalcoffee.com' },
  { contractId: 'ct-004', contractNumber: 'CTR-2025-004', franchiseId: 'fr-004', franchiseCode: 'CC-HCM-002', franchiseName: 'Capital Coffee District 7', status: 'ACTIVE', startDate: '2025-05-10', endDate: '2027-05-09', royaltyRate: 5.0, createdAt: '2025-05-05', createdBy: 'admin@capitalcoffee.com' },
  { contractId: 'ct-005', contractNumber: 'CTR-2024-005', franchiseId: 'fr-005', franchiseCode: 'CC-DN-001', franchiseName: 'Capital Coffee Đà Nẵng', status: 'TERMINATED', startDate: '2024-11-01', endDate: '2026-01-05', royaltyRate: 5.0, createdAt: '2024-10-28', createdBy: 'admin@capitalcoffee.com' },
  { contractId: 'ct-006', contractNumber: 'CTR-2025-006', franchiseId: 'fr-007', franchiseCode: 'CC-HP-001', franchiseName: 'Capital Coffee Hải Phòng', status: 'ACTIVE', startDate: '2025-03-22', endDate: '2027-03-21', royaltyRate: 5.5, createdAt: '2025-03-18', createdBy: 'admin@capitalcoffee.com' },
  { contractId: 'ct-007', contractNumber: 'CTR-2026-007', franchiseId: 'fr-008', franchiseCode: 'CC-BD-001', franchiseName: 'Capital Coffee Bình Dương', status: 'PENDING_ACTIVATION', startDate: '2026-04-01', endDate: '2028-03-31', royaltyRate: 5.8, createdAt: '2026-02-28', createdBy: 'admin@capitalcoffee.com' },
  { contractId: 'ct-008', contractNumber: 'CTR-2023-008', franchiseId: 'fr-009', franchiseCode: 'CC-HUE-001', franchiseName: 'Capital Coffee Huế', status: 'EXPIRED', startDate: '2023-07-01', endDate: '2025-06-30', royaltyRate: 4.5, createdAt: '2023-06-25', createdBy: 'admin@capitalcoffee.com' },
];

const FRANCHISE_LIST = ['CC-HN-001', 'CC-HN-002', 'CC-HCM-001', 'CC-HCM-002', 'CC-DN-001', 'CC-HP-001', 'CC-BD-001', 'CC-HUE-001'];

const STATUS_CFG: Record<ContractStatus, { label: string; cls: string }> = {
  ACTIVE:             { label: 'Active',              cls: 'bg-green-100 text-green-700' },
  DRAFT:              { label: 'Draft',               cls: 'bg-gray-100 text-gray-600' },
  PENDING_ACTIVATION: { label: 'Pending Activation',  cls: 'bg-yellow-100 text-yellow-700' },
  EXPIRED:            { label: 'Expired',             cls: 'bg-orange-100 text-orange-700' },
  TERMINATED:         { label: 'Terminated',          cls: 'bg-red-100 text-red-700' },
};

// ── Create Contract Modal ─────────────────────────────────────────────────────
function CreateContractModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({
    franchiseId: '', contractNumber: '', startDate: '', endDate: '',
    royaltyRate: '', createdBy: 'admin@capitalcoffee.com',
  });
  const [submitted, setSubmitted] = useState(false);
  const [success, setSuccess] = useState(false);

  const errors = {
    franchiseId: submitted && !form.franchiseId ? 'Franchise is required' : '',
    contractNumber: submitted && !form.contractNumber ? 'Contract number is required' : '',
    startDate: submitted && !form.startDate ? 'Start date is required' : '',
    endDate: submitted && !form.endDate ? 'End date is required' : submitted && form.startDate && form.endDate && form.endDate <= form.startDate ? 'End date must be after start date' : '',
    royaltyRate: submitted && !form.royaltyRate ? 'Royalty rate is required' : submitted && (Number(form.royaltyRate) < 0 || Number(form.royaltyRate) > 100) ? 'Must be 0–100' : '',
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const handleSubmit = () => {
    setSubmitted(true);
    if (!hasErrors && form.franchiseId && form.contractNumber && form.startDate && form.endDate && form.royaltyRate) {
      if (form.endDate > form.startDate && Number(form.royaltyRate) >= 0 && Number(form.royaltyRate) <= 100) {
        setSuccess(true);
      }
    }
  };

  if (success) return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm text-center">
        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
        <p className="font-semibold text-gray-900 text-lg">Contract Created</p>
        <p className="text-gray-600 text-sm mt-1">Contract <strong>{form.contractNumber}</strong> has been created as Draft.</p>
        <button onClick={onClose} className="mt-5 w-full py-2 bg-amber-600 text-white rounded-lg font-medium">Done</button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Create Contract</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <div className="p-6 space-y-4">
          {/* Franchise */}
          <div>
            <label htmlFor="cc-franchise" className="block text-sm font-medium text-gray-700 mb-1">Franchise <span className="text-red-500">*</span></label>
            <select id="cc-franchise" value={form.franchiseId} onChange={e => setForm(f => ({ ...f, franchiseId: e.target.value }))}
              className={`w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${errors.franchiseId ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}>
              <option value="">Select franchise...</option>
              {FRANCHISE_LIST.map(fc => <option key={fc} value={fc}>{fc}</option>)}
            </select>
            {errors.franchiseId && <p className="text-xs text-red-600 mt-1">{errors.franchiseId}</p>}
          </div>
          {/* Contract Number */}
          <div>
            <label htmlFor="cc-number" className="block text-sm font-medium text-gray-700 mb-1">Contract Number <span className="text-red-500">*</span></label>
            <input id="cc-number" type="text" value={form.contractNumber} onChange={e => setForm(f => ({ ...f, contractNumber: e.target.value }))}
              placeholder="CTR-2026-XXX"
              className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${errors.contractNumber ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {errors.contractNumber && <p className="text-xs text-red-600 mt-1">{errors.contractNumber}</p>}
          </div>
          {/* Date Range */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="cc-start" className="block text-sm font-medium text-gray-700 mb-1">Start Date <span className="text-red-500">*</span></label>
              <input id="cc-start" type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${errors.startDate ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
              {errors.startDate && <p className="text-xs text-red-600 mt-1">{errors.startDate}</p>}
            </div>
            <div>
              <label htmlFor="cc-end" className="block text-sm font-medium text-gray-700 mb-1">End Date <span className="text-red-500">*</span></label>
              <input id="cc-end" type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${errors.endDate ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
              {errors.endDate && <p className="text-xs text-red-600 mt-1">{errors.endDate}</p>}
            </div>
          </div>
          {/* Royalty Rate */}
          <div>
            <label htmlFor="cc-royalty" className="block text-sm font-medium text-gray-700 mb-1">Royalty Rate (%) <span className="text-red-500">*</span></label>
            <input id="cc-royalty" type="number" min={0} max={100} step={0.1} value={form.royaltyRate} onChange={e => setForm(f => ({ ...f, royaltyRate: e.target.value }))}
              placeholder="e.g. 5.5"
              className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${errors.royaltyRate ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {errors.royaltyRate && <p className="text-xs text-red-600 mt-1">{errors.royaltyRate}</p>}
          </div>
          {/* Created By (prefilled) */}
          <div>
            <label htmlFor="cc-by" className="block text-sm font-medium text-gray-700 mb-1">Created By</label>
            <input id="cc-by" type="text" value={form.createdBy} readOnly className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-500" />
          </div>
        </div>
        <div className="flex gap-3 p-6 pt-0">
          <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
          <button onClick={handleSubmit} className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium">Create Contract</button>
        </div>
      </div>
    </div>
  );
}

// ── Activate Contract Dialog ──────────────────────────────────────────────────
function ActivateDialog({ contract, onClose }: { contract: Contract; onClose: () => void }) {
  const [done, setDone] = useState(false);
  const hasActiveContract = MOCK.some(c => c.franchiseId === contract.franchiseId && c.status === 'ACTIVE');

  if (done) return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm text-center">
        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
        <p className="font-semibold text-gray-900">Contract Activated</p>
        <button onClick={onClose} className="mt-4 px-6 py-2 bg-amber-600 text-white rounded-lg font-medium">Done</button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Activate Contract</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <div className="p-6 space-y-3">
          <p className="text-sm text-gray-600">Contract: <strong className="text-gray-900">{contract.contractNumber}</strong></p>
          <p className="text-sm text-gray-600">Franchise: <strong className="text-gray-900">{contract.franchiseCode}</strong></p>
          {hasActiveContract && (
            <div className="p-3 bg-red-50 rounded-lg flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">This franchise already has an active contract. Activating this will replace it.</p>
            </div>
          )}
          {!hasActiveContract && (
            <div className="p-3 bg-green-50 rounded-lg flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-green-700">No conflicting active contract found. Ready to activate.</p>
            </div>
          )}
        </div>
        <div className="flex gap-3 p-6 pt-0">
          <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
          <button onClick={() => setDone(true)} className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium">Activate</button>
        </div>
      </div>
    </div>
  );
}

// ── Renew Contract Dialog ─────────────────────────────────────────────────────
function RenewDialog({ contract, onClose }: { contract: Contract; onClose: () => void }) {
  const [newEndDate, setNewEndDate] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(false);
  const error = submitted && (!newEndDate || newEndDate <= contract.endDate) ? 'New end date must be after current end date' : '';

  if (done) return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm text-center">
        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
        <p className="font-semibold text-gray-900">Contract Renewed</p>
        <p className="text-sm text-gray-600 mt-1">New end date: <strong>{newEndDate}</strong></p>
        <button onClick={onClose} className="mt-4 px-6 py-2 bg-amber-600 text-white rounded-lg font-medium">Done</button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Renew Contract</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-3 bg-gray-50 rounded-lg text-sm">
            <span className="text-gray-500">Current end date:</span>
            <span className="font-semibold text-gray-900 ml-2">{contract.endDate}</span>
          </div>
          <div>
            <label htmlFor="renew-end" className="block text-sm font-medium text-gray-700 mb-1">New End Date <span className="text-red-500">*</span></label>
            <input id="renew-end" type="date" value={newEndDate} onChange={e => setNewEndDate(e.target.value)} min={contract.endDate}
              className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${error ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
          </div>
        </div>
        <div className="flex gap-3 p-6 pt-0">
          <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
          <button onClick={() => { setSubmitted(true); if (newEndDate && newEndDate > contract.endDate) setDone(true); }}
            className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium">Renew</button>
        </div>
      </div>
    </div>
  );
}

// ── Terminate Contract Dialog ─────────────────────────────────────────────────
function TerminateDialog({ contract, onClose }: { contract: Contract; onClose: () => void }) {
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(false);
  const error = submitted && !reason ? 'Termination reason is required' : '';

  if (done) return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm text-center">
        <XOctagon className="w-12 h-12 text-red-400 mx-auto mb-3" />
        <p className="font-semibold text-gray-900">Contract Terminated</p>
        <button onClick={onClose} className="mt-4 px-6 py-2 bg-amber-600 text-white rounded-lg font-medium">Done</button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Terminate Contract</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-3 bg-red-50 rounded-lg flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700"><strong>This action is irreversible.</strong> The contract will be permanently terminated.</p>
          </div>
          <div>
            <label htmlFor="terminate-reason" className="block text-sm font-medium text-gray-700 mb-1">Termination Reason <span className="text-red-500">*</span></label>
            <textarea id="terminate-reason" rows={4} value={reason} onChange={e => setReason(e.target.value)}
              placeholder="Describe the reason for termination..."
              className={`w-full px-4 py-3 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none ${error ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
          </div>
        </div>
        <div className="flex gap-3 p-6 pt-0">
          <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
          <button onClick={() => { setSubmitted(true); if (reason) setDone(true); }}
            className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium">Terminate</button>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export function ContractList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ContractStatus | 'ALL'>('ALL');
  const [sortKey, setSortKey] = useState<SortKey>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 6;

  const [showCreate, setShowCreate] = useState(false);
  const [activateTarget, setActivateTarget] = useState<Contract | null>(null);
  const [renewTarget, setRenewTarget] = useState<Contract | null>(null);
  const [terminateTarget, setTerminateTarget] = useState<Contract | null>(null);

  const handleSort = (key: SortKey) => {
    if (key === sortKey) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const filtered = useMemo(() => {
    let list = [...MOCK];
    if (search) list = list.filter(c =>
      c.contractNumber.toLowerCase().includes(search.toLowerCase()) ||
      c.franchiseCode.toLowerCase().includes(search.toLowerCase()) ||
      c.franchiseName.toLowerCase().includes(search.toLowerCase())
    );
    if (statusFilter !== 'ALL') list = list.filter(c => c.status === statusFilter);
    list.sort((a, b) => {
      const av = a[sortKey] as string;
      const bv = b[sortKey] as string;
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
    return list;
  }, [search, statusFilter, sortKey, sortDir]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Contract Management</h1>
          <p className="text-gray-600 mt-1">Search & manage franchise contracts — S22 Create · S23 Search · S24 List</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium">
          <Plus className="w-4 h-4" /> Create Contract
        </button>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit flex-wrap">
        {(['ALL', 'ACTIVE', 'DRAFT', 'PENDING_ACTIVATION', 'EXPIRED', 'TERMINATED'] as const).map(s => (
          <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${statusFilter === s ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
            {s.replace('_', ' ')}
            <span className="ml-1 text-gray-400">({s === 'ALL' ? MOCK.length : MOCK.filter(c => c.status === s).length})</span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by contract number or franchise..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {([
                  { key: 'contractNumber' as SortKey, label: 'Contract #' },
                  { key: 'franchiseCode' as SortKey, label: 'Franchise' },
                  { key: 'status' as SortKey, label: 'Status' },
                  { key: 'startDate' as SortKey, label: 'Start Date' },
                  { key: 'endDate' as SortKey, label: 'End Date' },
                  { key: 'createdAt' as SortKey, label: 'Created At' },
                ]).map(col => (
                  <th key={col.key} onClick={() => handleSort(col.key)} className="text-left py-3 px-4 text-gray-600 font-medium cursor-pointer hover:text-amber-700 select-none">
                    <span className="flex items-center gap-1">
                      {col.label}
                      {col.key === sortKey ? (sortDir === 'asc' ? <ChevronUp className="w-3 h-3 text-amber-600" /> : <ChevronDown className="w-3 h-3 text-amber-600" />) : <ChevronUp className="w-3 h-3 opacity-20" />}
                    </span>
                  </th>
                ))}
                <th className="text-left py-3 px-4 text-gray-600 font-medium">Royalty</th>
                <th className="text-center py-3 px-4 text-gray-600 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.map(c => {
                const sc = STATUS_CFG[c.status];
                return (
                  <tr key={c.contractId} className="border-b border-gray-100 hover:bg-amber-50 transition-colors">
                    <td className="py-3 px-4 font-medium text-gray-900">{c.contractNumber}</td>
                    <td className="py-3 px-4">
                      <div className="text-gray-900 font-medium">{c.franchiseCode}</div>
                      <div className="text-xs text-gray-400">{c.franchiseName}</div>
                    </td>
                    <td className="py-3 px-4"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${sc.cls}`}>{sc.label}</span></td>
                    <td className="py-3 px-4 text-gray-600">{c.startDate}</td>
                    <td className="py-3 px-4 text-gray-600">{c.endDate}</td>
                    <td className="py-3 px-4 text-gray-500 text-xs">{c.createdAt}</td>
                    <td className="py-3 px-4 text-gray-600">{c.royaltyRate}%</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => navigate(`/admin/contract-detail?id=${c.contractId}`)} title="View" className="p-1.5 hover:bg-gray-100 rounded-lg">
                          <Eye className="w-4 h-4 text-gray-500" />
                        </button>
                        {(c.status === 'DRAFT' || c.status === 'PENDING_ACTIVATION') && (
                          <button onClick={() => setActivateTarget(c)} title="Activate" className="p-1.5 hover:bg-green-50 rounded-lg">
                            <Power className="w-4 h-4 text-green-600" />
                          </button>
                        )}
                        {c.status === 'ACTIVE' && (
                          <button onClick={() => setRenewTarget(c)} title="Renew" className="p-1.5 hover:bg-amber-50 rounded-lg">
                            <RefreshCw className="w-4 h-4 text-amber-600" />
                          </button>
                        )}
                        {(c.status === 'ACTIVE' || c.status === 'DRAFT') && (
                          <button onClick={() => setTerminateTarget(c)} title="Terminate" className="p-1.5 hover:bg-red-50 rounded-lg">
                            <XOctagon className="w-4 h-4 text-red-500" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paged.length === 0 && (
                <tr><td colSpan={8} className="py-12 text-center text-gray-500">
                  <FileText className="w-10 h-10 mx-auto mb-2 text-gray-300" /><p>No contracts found.</p>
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
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50">Previous</button>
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

      {showCreate && <CreateContractModal onClose={() => setShowCreate(false)} />}
      {activateTarget && <ActivateDialog contract={activateTarget} onClose={() => setActivateTarget(null)} />}
      {renewTarget && <RenewDialog contract={renewTarget} onClose={() => setRenewTarget(null)} />}
      {terminateTarget && <TerminateDialog contract={terminateTarget} onClose={() => setTerminateTarget(null)} />}
    </div>
  );
}
