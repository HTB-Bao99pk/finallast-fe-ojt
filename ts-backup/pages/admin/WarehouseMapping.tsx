import { useState, useMemo } from 'react';
import { Warehouse, Plus, Save, Search, ChevronDown, CheckCircle, X, AlertTriangle } from 'lucide-react';

// ── Mock Data ─────────────────────────────────────────────────────────────────
const FRANCHISES = [
  { id: 'fr-001', code: 'CC-HN-001', name: 'Capital Coffee Hoàn Kiếm', region: 'North' },
  { id: 'fr-002', code: 'CC-HN-002', name: 'Capital Coffee Đống Đa', region: 'North' },
  { id: 'fr-003', code: 'CC-HCM-001', name: 'Capital Coffee District 1', region: 'South' },
  { id: 'fr-004', code: 'CC-HCM-002', name: 'Capital Coffee District 7', region: 'South' },
  { id: 'fr-007', code: 'CC-HP-001', name: 'Capital Coffee Hải Phòng', region: 'North' },
  { id: 'fr-008', code: 'CC-BD-001', name: 'Capital Coffee Bình Dương', region: 'South' },
  { id: 'fr-009', code: 'CC-HUE-001', name: 'Capital Coffee Huế', region: 'Central' },
];

interface WarehouseRecord {
  id: string; code: string; name: string; address: string; region: string; capacity: number; currentUsage: number;
}

const WAREHOUSES: WarehouseRecord[] = [
  { id: 'wh-001', code: 'WH-HN-01', name: 'Hanoi Central Warehouse', address: '45 Cầu Giấy, Hà Nội', region: 'North', capacity: 1000, currentUsage: 720 },
  { id: 'wh-002', code: 'WH-HCM-01', name: 'HCMC South Warehouse', address: '120 Nguyễn Văn Linh, Q7, TP.HCM', region: 'South', capacity: 1500, currentUsage: 980 },
  { id: 'wh-003', code: 'WH-DN-01', name: 'Da Nang Central Depot', address: '88 Điện Biên Phủ, Đà Nẵng', region: 'Central', capacity: 600, currentUsage: 310 },
];

interface Mapping {
  franchiseId: string; warehouseId: string; assignedAt: string; assignedBy: string;
}

const INITIAL_MAPPINGS: Mapping[] = [
  { franchiseId: 'fr-001', warehouseId: 'wh-001', assignedAt: '2025-01-10', assignedBy: 'logistics@capitalcoffee.com' },
  { franchiseId: 'fr-002', warehouseId: 'wh-001', assignedAt: '2025-02-15', assignedBy: 'logistics@capitalcoffee.com' },
  { franchiseId: 'fr-004', warehouseId: 'wh-002', assignedAt: '2025-05-10', assignedBy: 'logistics@capitalcoffee.com' },
  { franchiseId: 'fr-007', warehouseId: 'wh-001', assignedAt: '2025-03-22', assignedBy: 'logistics@capitalcoffee.com' },
];

// ── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ msg, onClose }: { msg: string; onClose: () => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-xl">
      <CheckCircle className="w-4 h-4 text-green-400" />
      <span className="text-sm">{msg}</span>
      <button onClick={onClose}><X className="w-4 h-4 opacity-60 hover:opacity-100" /></button>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export function WarehouseMapping() {
  const [mappings, setMappings] = useState<Mapping[]>(INITIAL_MAPPINGS);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');

  // Form state
  const [formFranchise, setFormFranchise] = useState('');
  const [formWarehouse, setFormWarehouse] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const currentMapping = formFranchise ? mappings.find(m => m.franchiseId === formFranchise) : null;
  const currentWarehouse = currentMapping ? WAREHOUSES.find(w => w.id === currentMapping.warehouseId) : null;

  const formErrors = {
    franchise: submitted && !formFranchise ? 'Select a franchise' : '',
    warehouse: submitted && !formWarehouse ? 'Select a warehouse' : '',
  };

  const handleSave = () => {
    setSubmitted(true);
    if (!formFranchise || !formWarehouse) return;
    setMappings(prev => {
      const without = prev.filter(m => m.franchiseId !== formFranchise);
      return [...without, { franchiseId: formFranchise, warehouseId: formWarehouse, assignedAt: '2026-03-15', assignedBy: 'logistics@capitalcoffee.com' }];
    });
    const franchise = FRANCHISES.find(f => f.id === formFranchise);
    const warehouse = WAREHOUSES.find(w => w.id === formWarehouse);
    setToast(`${warehouse?.name} assigned to ${franchise?.code}`);
    setFormFranchise(''); setFormWarehouse(''); setSubmitted(false);
    setTimeout(() => setToast(''), 4000);
  };

  const handleRemove = (franchiseId: string) => {
    setMappings(prev => prev.filter(m => m.franchiseId !== franchiseId));
    const franchise = FRANCHISES.find(f => f.id === franchiseId);
    setToast(`Mapping removed for ${franchise?.code}`);
    setTimeout(() => setToast(''), 4000);
  };

  const filtered = useMemo(() => {
    if (!search) return FRANCHISES;
    const q = search.toLowerCase();
    return FRANCHISES.filter(f => f.code.toLowerCase().includes(q) || f.name.toLowerCase().includes(q));
  }, [search]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Warehouse Mapping</h1>
        <p className="text-gray-600 mt-1">S31 – Configure which warehouse serves each franchise (Logistics Admin)</p>
      </div>

      {/* Warehouse summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {WAREHOUSES.map(wh => {
          const pct = Math.round((wh.currentUsage / wh.capacity) * 100);
          const assignedCount = mappings.filter(m => m.warehouseId === wh.id).length;
          return (
            <div key={wh.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{wh.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{wh.code} · {wh.region}</p>
                </div>
                <Warehouse className="w-5 h-5 text-amber-400" />
              </div>
              <p className="text-xs text-gray-500 mb-1">Capacity: {wh.currentUsage}/{wh.capacity} pallets ({pct}%)</p>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${pct > 85 ? 'bg-red-500' : pct > 60 ? 'bg-amber-400' : 'bg-green-400'}`} style={{ width: `${pct}%` }} />
              </div>
              <p className="text-xs text-amber-700 mt-2 font-medium">{assignedCount} franchise(s) assigned</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Assignment Form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-amber-600" /> Assign / Reassign
            </h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="wm-franchise" className="block text-sm font-medium text-gray-700 mb-1">Franchise <span className="text-red-500">*</span></label>
                <div className="relative">
                  <select id="wm-franchise" value={formFranchise} onChange={e => { setFormFranchise(e.target.value); setFormWarehouse(''); setSubmitted(false); }}
                    className={`w-full appearance-none px-4 py-2.5 pr-10 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white ${formErrors.franchise ? 'border-red-400' : 'border-gray-200'}`}>
                    <option value="">Select franchise...</option>
                    {FRANCHISES.map(f => <option key={f.id} value={f.id}>{f.code}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
                {formErrors.franchise && <p className="text-xs text-red-600 mt-1">{formErrors.franchise}</p>}
              </div>

              {formFranchise && (
                <div className={`p-3 rounded-lg text-sm ${currentWarehouse ? 'bg-amber-50' : 'bg-gray-50'}`}>
                  <p className="text-xs text-gray-500 mb-0.5">Current Mapping</p>
                  {currentWarehouse
                    ? <p className="font-medium text-gray-900">{currentWarehouse.name}</p>
                    : <p className="text-gray-400 italic">No warehouse assigned</p>}
                </div>
              )}

              <div>
                <label htmlFor="wm-warehouse" className="block text-sm font-medium text-gray-700 mb-1">New Warehouse <span className="text-red-500">*</span></label>
                <div className="relative">
                  <select id="wm-warehouse" value={formWarehouse} onChange={e => setFormWarehouse(e.target.value)}
                    className={`w-full appearance-none px-4 py-2.5 pr-10 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white ${formErrors.warehouse ? 'border-red-400' : 'border-gray-200'}`}>
                    <option value="">Select warehouse...</option>
                    {WAREHOUSES.map(w => <option key={w.id} value={w.id}>{w.name} ({w.region})</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
                {formErrors.warehouse && <p className="text-xs text-red-600 mt-1">{formErrors.warehouse}</p>}
              </div>

              {formWarehouse && formFranchise && currentWarehouse && currentWarehouse.id !== formWarehouse && (
                <div className="p-3 bg-yellow-50 rounded-lg flex gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-yellow-700">This will replace the current mapping.</p>
                </div>
              )}

              <button onClick={handleSave} className="w-full flex items-center justify-center gap-2 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium">
                <Save className="w-4 h-4" /> Save Mapping
              </button>
            </div>
          </div>
        </div>

        {/* Mapping Table */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">All Franchise Mappings</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search franchise..."
                  className="pl-9 pr-4 py-2 rounded-lg border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
              </div>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Franchise</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Region</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Assigned Warehouse</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Assigned Date</th>
                  <th className="text-center py-3 px-4 text-gray-600 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(f => {
                  const mapping = mappings.find(m => m.franchiseId === f.id);
                  const wh = mapping ? WAREHOUSES.find(w => w.id === mapping.warehouseId) : null;
                  return (
                    <tr key={f.id} className="border-b border-gray-100 hover:bg-amber-50 transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-medium text-gray-900">{f.code}</p>
                        <p className="text-xs text-gray-400">{f.name}</p>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{f.region}</td>
                      <td className="py-3 px-4">
                        {wh
                          ? <span className="text-gray-900 font-medium">{wh.name}</span>
                          : <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700">Not Assigned</span>}
                      </td>
                      <td className="py-3 px-4 text-gray-500 text-xs">{mapping?.assignedAt ?? '—'}</td>
                      <td className="py-3 px-4 text-center">
                        {mapping && (
                          <button onClick={() => handleRemove(f.id)}
                            className="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded">
                            Remove
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {toast && <Toast msg={toast} onClose={() => setToast('')} />}
    </div>
  );
}
