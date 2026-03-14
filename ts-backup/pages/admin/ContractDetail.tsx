import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import {
  ArrowLeft, FileText, Calendar, CheckCircle, XOctagon,
  RefreshCw, AlertTriangle, X, Clock, User, Building2,
} from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────
type ContractStatus = 'DRAFT' | 'ACTIVE' | 'EXPIRED' | 'TERMINATED' | 'PENDING_ACTIVATION';

interface ContractEvent {
  eventId: string; eventType: string; performedBy: string; timestamp: string; note: string;
}
interface ContractDetail {
  contractId: string; contractNumber: string;
  franchiseId: string; franchiseCode: string; franchiseName: string;
  status: ContractStatus; startDate: string; endDate: string;
  royaltyRate: number; createdAt: string; updatedAt: string; createdBy: string;
  events: ContractEvent[];
}

// ── Mock Data ─────────────────────────────────────────────────────────────────
const MOCK_CONTRACTS: Record<string, ContractDetail> = {
  'ct-001': {
    contractId: 'ct-001', contractNumber: 'CTR-2025-001',
    franchiseId: 'fr-001', franchiseCode: 'CC-HN-001', franchiseName: 'Capital Coffee Hoàn Kiếm',
    status: 'ACTIVE', startDate: '2025-01-10', endDate: '2027-01-09',
    royaltyRate: 5.5, createdAt: '2025-01-05', updatedAt: '2025-01-10', createdBy: 'admin@capitalcoffee.com',
    events: [
      { eventId: 'ev-1', eventType: 'CREATED', performedBy: 'admin@capitalcoffee.com', timestamp: '2025-01-05 09:00', note: 'Contract created as Draft' },
      { eventId: 'ev-2', eventType: 'ACTIVATED', performedBy: 'admin@capitalcoffee.com', timestamp: '2025-01-10 14:22', note: 'Contract activated. All pre-conditions met.' },
    ],
  },
  'ct-003': {
    contractId: 'ct-003', contractNumber: 'CTR-2026-003',
    franchiseId: 'fr-003', franchiseCode: 'CC-HCM-001', franchiseName: 'Capital Coffee District 1',
    status: 'DRAFT', startDate: '2026-04-01', endDate: '2028-03-31',
    royaltyRate: 6.0, createdAt: '2026-03-01', updatedAt: '2026-03-01', createdBy: 'admin@capitalcoffee.com',
    events: [
      { eventId: 'ev-3', eventType: 'CREATED', performedBy: 'admin@capitalcoffee.com', timestamp: '2026-03-01 10:15', note: 'Contract created as Draft' },
    ],
  },
  'ct-007': {
    contractId: 'ct-007', contractNumber: 'CTR-2026-007',
    franchiseId: 'fr-008', franchiseCode: 'CC-BD-001', franchiseName: 'Capital Coffee Bình Dương',
    status: 'PENDING_ACTIVATION', startDate: '2026-04-01', endDate: '2028-03-31',
    royaltyRate: 5.8, createdAt: '2026-02-28', updatedAt: '2026-03-05', createdBy: 'admin@capitalcoffee.com',
    events: [
      { eventId: 'ev-4', eventType: 'CREATED', performedBy: 'admin@capitalcoffee.com', timestamp: '2026-02-28 11:00', note: 'Contract created' },
      { eventId: 'ev-5', eventType: 'SUBMITTED_FOR_ACTIVATION', performedBy: 'admin@capitalcoffee.com', timestamp: '2026-03-05 15:30', note: 'Submitted for activation review' },
    ],
  },
};

const DEFAULT_CONTRACT: ContractDetail = {
  contractId: 'ct-001', contractNumber: 'CTR-2025-001',
  franchiseId: 'fr-001', franchiseCode: 'CC-HN-001', franchiseName: 'Capital Coffee Hoàn Kiếm',
  status: 'ACTIVE', startDate: '2025-01-10', endDate: '2027-01-09',
  royaltyRate: 5.5, createdAt: '2025-01-05', updatedAt: '2025-01-10', createdBy: 'admin@capitalcoffee.com',
  events: [
    { eventId: 'ev-1', eventType: 'CREATED', performedBy: 'admin@capitalcoffee.com', timestamp: '2025-01-05 09:00', note: 'Contract created as Draft' },
    { eventId: 'ev-2', eventType: 'ACTIVATED', performedBy: 'admin@capitalcoffee.com', timestamp: '2025-01-10 14:22', note: 'Contract activated.' },
  ],
};

const STATUS_CFG: Record<ContractStatus, { label: string; cls: string }> = {
  ACTIVE:             { label: 'Active',              cls: 'bg-green-100 text-green-700 border-green-200' },
  DRAFT:              { label: 'Draft',               cls: 'bg-gray-100 text-gray-600 border-gray-200' },
  PENDING_ACTIVATION: { label: 'Pending Activation',  cls: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  EXPIRED:            { label: 'Expired',             cls: 'bg-orange-100 text-orange-700 border-orange-200' },
  TERMINATED:         { label: 'Terminated',          cls: 'bg-red-100 text-red-700 border-red-200' },
};

const EVENT_ICONS: Record<string, string> = {
  CREATED: '📄', ACTIVATED: '✅', RENEWED: '🔄', TERMINATED: '🚫',
  SUBMITTED_FOR_ACTIVATION: '📤', UPDATED: '✏️',
};

// ── Activate Dialog ────────────────────────────────────────────────────────────
function ActivateDialog({ contract, onClose }: { contract: ContractDetail; onClose: () => void }) {
  const [done, setDone] = useState(false);
  if (done) return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm text-center">
        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
        <p className="font-semibold text-gray-900 text-lg">Contract Activated!</p>
        <p className="text-gray-500 text-sm mt-1">{contract.contractNumber} is now active.</p>
        <button onClick={onClose} className="mt-5 w-full py-2 bg-amber-600 text-white rounded-lg font-medium">Done</button>
      </div>
    </div>
  );
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Activate Contract</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <div className="p-6 space-y-3">
          <p className="text-sm text-gray-600">Activate <strong className="text-gray-900">{contract.contractNumber}</strong> for franchise <strong>{contract.franchiseCode}</strong>?</p>
          <p className="text-sm text-gray-600">Period: <strong>{contract.startDate}</strong> → <strong>{contract.endDate}</strong></p>
          <div className="p-3 bg-yellow-50 rounded-lg">
            <p className="text-sm text-yellow-700">Once activated, this contract becomes the binding agreement for the franchise.</p>
          </div>
        </div>
        <div className="flex gap-3 p-6 pt-0">
          <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
          <button onClick={() => setDone(true)} className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium">Activate</button>
        </div>
      </div>
    </div>
  );
}

// ── Renew Dialog ───────────────────────────────────────────────────────────────
function RenewDialog({ contract, onClose }: { contract: ContractDetail; onClose: () => void }) {
  const [newEndDate, setNewEndDate] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(false);
  const error = submitted && (!newEndDate || newEndDate <= contract.endDate) ? 'New end date must be after current end date' : '';
  if (done) return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm text-center">
        <RefreshCw className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <p className="font-semibold text-gray-900 text-lg">Contract Renewed!</p>
        <p className="text-gray-500 text-sm mt-1">New end date: <strong>{newEndDate}</strong></p>
        <button onClick={onClose} className="mt-5 w-full py-2 bg-amber-600 text-white rounded-lg font-medium">Done</button>
      </div>
    </div>
  );
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Renew Contract</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-3 bg-gray-50 rounded-lg text-sm flex justify-between">
            <span className="text-gray-500">Current end date</span>
            <span className="font-semibold text-gray-900">{contract.endDate}</span>
          </div>
          <div>
            <label htmlFor="rd-end" className="block text-sm font-medium text-gray-700 mb-1">New End Date <span className="text-red-500">*</span></label>
            <input id="rd-end" type="date" value={newEndDate} onChange={e => setNewEndDate(e.target.value)} min={contract.endDate}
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

// ── Terminate Dialog ───────────────────────────────────────────────────────────
function TerminateDialog({ contract, onClose }: { contract: ContractDetail; onClose: () => void }) {
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(false);
  const error = submitted && !reason ? 'Termination reason is required' : '';
  if (done) return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm text-center">
        <XOctagon className="w-12 h-12 text-red-400 mx-auto mb-3" />
        <p className="font-semibold text-gray-900 text-lg">Terminated</p>
        <p className="text-gray-500 text-sm mt-1">{contract.contractNumber} has been terminated.</p>
        <button onClick={onClose} className="mt-5 w-full py-2 bg-gray-700 text-white rounded-lg font-medium">Close</button>
      </div>
    </div>
  );
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Terminate Contract</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-3 bg-red-50 rounded-lg flex gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700"><strong>Irreversible action.</strong> The contract will be permanently terminated and cannot be reactivated.</p>
          </div>
          <div>
            <label htmlFor="td-reason" className="block text-sm font-medium text-gray-700 mb-1">Reason <span className="text-red-500">*</span></label>
            <textarea id="td-reason" rows={4} value={reason} onChange={e => setReason(e.target.value)}
              placeholder="Describe why this contract is being terminated..."
              className={`w-full px-4 py-3 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none ${error ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
          </div>
        </div>
        <div className="flex gap-3 p-6 pt-0">
          <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
          <button onClick={() => { setSubmitted(true); if (reason) setDone(true); }}
            className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium">Terminate Contract</button>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export function ContractDetail() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id') ?? 'ct-001';
  const contract = MOCK_CONTRACTS[id] ?? DEFAULT_CONTRACT;
  const sc = STATUS_CFG[contract.status];

  const [showActivate, setShowActivate] = useState(false);
  const [showRenew, setShowRenew] = useState(false);
  const [showTerminate, setShowTerminate] = useState(false);
  const canActivate = contract.status === 'DRAFT' || contract.status === 'PENDING_ACTIVATION';
  const canRenew = contract.status === 'ACTIVE';
  const canTerminate = contract.status === 'ACTIVE' || contract.status === 'DRAFT';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/admin/contracts')}
            className="p-2 hover:bg-gray-100 rounded-lg text-gray-500"><ArrowLeft className="w-5 h-5" /></button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{contract.contractNumber}</h1>
              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${sc.cls}`}>{sc.label}</span>
            </div>
            <p className="text-gray-500 text-sm mt-1">{contract.franchiseCode} · {contract.franchiseName}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {canActivate && (
            <button onClick={() => setShowActivate(true)} className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium">
              <CheckCircle className="w-4 h-4" /> Activate
            </button>
          )}
          {canRenew && (
            <button onClick={() => setShowRenew(true)} className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium">
              <RefreshCw className="w-4 h-4" /> Renew
            </button>
          )}
          {canTerminate && (
            <button onClick={() => setShowTerminate(true)} className="flex items-center gap-2 px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50">
              <XOctagon className="w-4 h-4" /> Terminate
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contract Info */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2"><FileText className="w-4 h-4 text-amber-600" />Contract Information</h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Contract ID', value: contract.contractId },
                { label: 'Contract Number', value: contract.contractNumber },
                { label: 'Franchise Code', value: contract.franchiseCode },
                { label: 'Franchise Name', value: contract.franchiseName },
                { label: 'Royalty Rate', value: `${contract.royaltyRate}%` },
                { label: 'Status', value: <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${sc.cls}`}>{sc.label}</span> },
              ].map(item => (
                <div key={item.label} className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-0.5">{item.label}</p>
                  <p className="text-sm font-medium text-gray-900">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2"><Calendar className="w-4 h-4 text-amber-600" />Contract Duration</h2>
            <div className="flex items-center gap-4">
              <div className="flex-1 p-4 bg-amber-50 rounded-xl text-center">
                <p className="text-xs text-amber-600 mb-1">Start Date</p>
                <p className="text-xl font-bold text-amber-700">{contract.startDate}</p>
              </div>
              <div className="text-gray-400 font-bold">→</div>
              <div className="flex-1 p-4 bg-gray-50 rounded-xl text-center">
                <p className="text-xs text-gray-500 mb-1">End Date</p>
                <p className="text-xl font-bold text-gray-700">{contract.endDate}</p>
              </div>
            </div>
          </div>

          {/* Event History */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2"><Clock className="w-4 h-4 text-amber-600" />Event History</h2>
            <div className="space-y-4">
              {contract.events.map((ev) => (
                <div key={ev.eventId} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center text-base">{EVENT_ICONS[ev.eventType] ?? '📋'}</div>
                    <div className="flex-1 w-px bg-gray-200 mt-1" />
                  </div>
                  <div className="pb-4">
                    <p className="text-sm font-semibold text-gray-900">{ev.eventType.replace(/_/g, ' ')}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{ev.note}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <User className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-400">{ev.performedBy}</span>
                      <span className="text-xs text-gray-300">·</span>
                      <span className="text-xs text-gray-400">{ev.timestamp}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2"><Building2 className="w-4 h-4 text-amber-600" />Franchise</h2>
            <p className="text-sm font-semibold text-gray-900">{contract.franchiseName}</p>
            <p className="text-xs text-gray-500 mt-1">{contract.franchiseCode}</p>
            <button onClick={() => navigate(`/admin/franchise-detail?id=${contract.franchiseId}`)}
              className="mt-3 w-full py-2 text-sm text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg font-medium">
              View Franchise
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-3">Metadata</h2>
            {[
              { label: 'Created By', value: contract.createdBy },
              { label: 'Created At', value: contract.createdAt },
              { label: 'Last Updated', value: contract.updatedAt },
            ].map(item => (
              <div key={item.label} className="flex justify-between py-2 border-b border-gray-100 last:border-0">
                <span className="text-xs text-gray-500">{item.label}</span>
                <span className="text-xs font-medium text-gray-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showActivate && <ActivateDialog contract={contract} onClose={() => setShowActivate(false)} />}
      {showRenew && <RenewDialog contract={contract} onClose={() => setShowRenew(false)} />}
      {showTerminate && <TerminateDialog contract={contract} onClose={() => setShowTerminate(false)} />}
    </div>
  );
}
