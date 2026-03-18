import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { http } from '../../../utils/axiosClient';
import { API_GATE_WAY } from '../../../features/franchise/api/franchiseApi';
import { Clock, Save, CheckCircle, X } from 'lucide-react';
const DAYS = [
    { key: 'monday', label: 'Monday' },
    { key: 'tuesday', label: 'Tuesday' },
    { key: 'wednesday', label: 'Wednesday' },
    { key: 'thursday', label: 'Thursday' },
    { key: 'friday', label: 'Friday' },
    { key: 'saturday', label: 'Saturday' },
    { key: 'sunday', label: 'Sunday' },
];
const INITIAL_SCHEDULE = {
    monday: { open: '07:00', close: '22:00', closed: false },
    tuesday: { open: '07:00', close: '22:00', closed: false },
    wednesday: { open: '07:00', close: '22:00', closed: false },
    thursday: { open: '07:00', close: '22:00', closed: false },
    friday: { open: '07:00', close: '23:00', closed: false },
    saturday: { open: '07:00', close: '23:00', closed: false },
    sunday: { open: '08:00', close: '21:00', closed: false },
};
// ── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ msg, onClose }) {
    return (<div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-xl">
      <CheckCircle className="w-4 h-4 text-green-400"/>
      <span className="text-sm">{msg}</span>
      <button onClick={onClose}><X className="w-4 h-4 opacity-60 hover:opacity-100"/></button>
    </div>);
}
// ── Main Component ─────────────────────────────────────────────────────────────
export function OpeningHoursPage() {
  const [searchParams] = useSearchParams();
  const franchiseId = searchParams.get('id');
  const [schedule, setSchedule] = useState(INITIAL_SCHEDULE);
    const [errors, setErrors] = useState({});
    const [toast, setToast] = useState('');
    const [hasChanges, setHasChanges] = useState(false);
    const updateDay = (day, field, value) => {
        setSchedule(prev => ({ ...prev, [day]: { ...prev[day], [field]: value } }));
        setErrors(prev => ({ ...prev, [day]: undefined }));
        setHasChanges(true);
    };
    const validate = () => {
        const newErrors = {};
        for (const { key } of DAYS) {
            const day = schedule[key];
            if (!day.closed && day.open >= day.close) {
                newErrors[key] = 'Close time must be after open time';
            }
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    const handleSave = async () => {
      if (!validate())
        return;
      setHasChanges(false);
      // send PUT to api/opening-hour/{franchiseId}/opening-hours
      try {
        const payload = { openingHours: Object.keys(schedule).map(k => ({ day: k, open: schedule[k].open, close: schedule[k].close, closed: schedule[k].closed })) };
        const url = franchiseId ? `${API_GATE_WAY}/api/opening-hour/${franchiseId}/opening-hours` : '/api/opening-hour/unknown/opening-hours';
        await http(url, { method: 'PUT', body: JSON.stringify(payload) });
        setToast('Opening hours saved successfully');
        setTimeout(() => setToast(''), 4000);
      } catch (err) {
        setToast('Save failed: ' + (err?.message || err));
        setTimeout(() => setToast(''), 5000);
      }
    };
    const handleReset = () => {
        setSchedule(INITIAL_SCHEDULE);
        setErrors({});
        setHasChanges(false);
    };
    const handleApplyAll = (day) => {
        const source = schedule[day];
        setSchedule(prev => {
            const updated = { ...prev };
            for (const { key } of DAYS) {
                if (key !== day)
                    updated[key] = { ...source };
            }
            return updated;
        });
        setHasChanges(true);
    };
    const openDays = DAYS.filter(d => !schedule[d.key].closed).length;
    const closedDays = DAYS.length - openDays;
    return (<div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Opening Hours</h1>
          <p className="text-gray-600 mt-1">S28 – Configure store opening hours for each day of the week</p>
        </div>
        {hasChanges && (<div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="w-2 h-2 rounded-full bg-amber-500"/>
            <span className="text-xs text-amber-700 font-medium">Unsaved changes</span>
          </div>)}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-2xl font-bold text-green-600">{openDays}</p>
          <p className="text-sm text-gray-600 mt-0.5">Days Open</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-2xl font-bold text-gray-500">{closedDays}</p>
          <p className="text-sm text-gray-600 mt-0.5">Days Closed</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-2xl font-bold text-amber-600">
            {openDays > 0
            ? (() => {
                const opens = DAYS.filter(d => !schedule[d.key].closed).map(d => schedule[d.key].open);
                const closes = DAYS.filter(d => !schedule[d.key].closed).map(d => schedule[d.key].close);
                const minOpen = opens.sort()[0];
                const maxClose = closes.sort().reverse()[0];
                return `${minOpen}–${maxClose}`;
            })()
            : '—'}
          </p>
          <p className="text-sm text-gray-600 mt-0.5">Typical Hours</p>
        </div>
      </div>

      {/* Schedule Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-600"/> Weekly Schedule
          </h2>
          <p className="text-xs text-gray-400">Click "Apply to All" to copy a day's hours to all other days</p>
        </div>
        <div className="divide-y divide-gray-100">
          {DAYS.map(({ key, label }) => {
            const day = schedule[key];
            const isWeekend = key === 'saturday' || key === 'sunday';
            return (<div key={key} className={`flex items-center gap-4 px-6 py-4 ${isWeekend ? 'bg-amber-50/40' : ''} ${day.closed ? 'opacity-50' : ''}`}>
                {/* Day name */}
                <div className="w-28 flex-shrink-0">
                  <p className="text-sm font-semibold text-gray-900">{label}</p>
                  {isWeekend && <span className="text-xs text-amber-600">Weekend</span>}
                </div>

                {/* Closed toggle */}
                <label htmlFor={`closed-${key}`} className="flex items-center gap-2 cursor-pointer select-none flex-shrink-0">
                  <div className={`relative w-10 h-5 rounded-full transition-colors ${day.closed ? 'bg-gray-400' : 'bg-amber-600'}`} onClick={() => updateDay(key, 'closed', !day.closed)}>
                    <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${day.closed ? 'translate-x-0' : 'translate-x-5'}`}/>
                  </div>
                  <input id={`closed-${key}`} type="checkbox" className="sr-only" checked={day.closed} onChange={e => updateDay(key, 'closed', e.target.checked)}/>
                  <span className="text-xs text-gray-500 w-10">{day.closed ? 'Closed' : 'Open'}</span>
                </label>

                {/* Time pickers */}
                <div className="flex items-center gap-3 flex-1">
                  <div className="flex-1">
                    <label htmlFor={`open-${key}`} className="block text-xs text-gray-500 mb-1">Open</label>
                    <input id={`open-${key}`} type="time" value={day.open} disabled={day.closed} onChange={e => updateDay(key, 'open', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-gray-100 disabled:text-gray-400"/>
                  </div>
                  <span className="text-gray-400 text-sm mt-4">→</span>
                  <div className="flex-1">
                    <label htmlFor={`close-${key}`} className="block text-xs text-gray-500 mb-1">Close</label>
                    <input id={`close-${key}`} type="time" value={day.close} disabled={day.closed} onChange={e => updateDay(key, 'close', e.target.value)} className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-gray-100 disabled:text-gray-400 ${errors[key] ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}/>
                  </div>
                </div>

                {/* Hours span badge */}
                {!day.closed && !errors[key] && (<div className="text-xs text-gray-500 w-20 text-right">
                    {(() => {
                        const [oh, om] = day.open.split(':').map(Number);
                        const [ch, cm] = day.close.split(':').map(Number);
                        const mins = (ch * 60 + cm) - (oh * 60 + om);
                        const h = Math.floor(mins / 60);
                        const m = mins % 60;
                        return mins > 0 ? `${h}h${m > 0 ? ` ${m}m` : ''}` : '';
                    })()}
                  </div>)}

                {/* Apply to all button */}
                {!day.closed && (<button onClick={() => handleApplyAll(key)} className="text-xs text-amber-600 hover:text-amber-800 whitespace-nowrap px-2 py-1 hover:bg-amber-50 rounded-lg">
                    Apply to All
                  </button>)}

                {/* Error */}
                {errors[key] && <p className="text-xs text-red-600 w-40">{errors[key]}</p>}
              </div>);
        })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button onClick={handleSave} className="flex items-center gap-2 px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium">
          <Save className="w-4 h-4"/> Save Opening Hours
        </button>
        <button onClick={handleReset} className="px-6 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">
          Reset to Original
        </button>
      </div>

      {toast && <Toast msg={toast} onClose={() => setToast('')}/>}
    </div>);
}

