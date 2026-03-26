import React, { useEffect, useState } from "react";
import { Calendar, Clock, MapPin, UserPlus, CheckCircle2, UserCheck, CalendarDays } from "lucide-react";
import { http } from "../../../utils/axiosClient";
import { useAuth } from "../../../context/AuthContext";
// Import trực tiếp từ service thay vì viết lại hàm cục bộ
import { getShiftsByDate, fetchStaffByShift, assignStaffToShift } from "../../../services/shiftService"; 

// Cập nhật hàm lấy staff theo chi nhánh
async function getAllStaffs(branchId: string, page = 0, size = 10) {
    const q = new URLSearchParams({ page: String(page), size: String(size) });
    if (branchId) q.set("branchId", branchId);
    return http(`/api/shift-service/staffs?${q.toString()}`);
}

const getTodayDate = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatTime = (time: any) => {
    if (!time) return "—";
    if (typeof time === "string") return time.substring(0, 5);
    if (Array.isArray(time)) return `${String(time[0]).padStart(2, '0')}:${String(time[1] || 0).padStart(2, '0')}`;
    return "—";
};

const formatDateUI = (d: any) => {
    if (!d) return "—";
    let year, month, day;
    if (Array.isArray(d)) { year = d[0]; month = String(d[1]).padStart(2, '0'); day = String(d[2]).padStart(2, '0'); }
    else if (typeof d === "string") {
        if (/^\d{4}-\d{2}-\d{2}$/.test(d)) { [year, month, day] = d.split('-'); } else return d.replace(/-/g, '/');
    } else return String(d);
    return `${day}/${month}/${year}`;
};

const renderGender = (gender: string) => {
    if (!gender) return null;
    if (gender === "MALE") return <span className="text-blue-600 font-bold text-[10px] bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">Male</span>;
    if (gender === "FEMALE") return <span className="text-pink-600 font-bold text-[10px] bg-pink-50 px-1.5 py-0.5 rounded border border-pink-100">Female</span>;
    return <span className="text-gray-500 font-bold text-[10px] bg-gray-100 px-1.5 py-0.5 rounded border border-gray-200">Other</span>;
};

export default function AssignStaff() {
    const { user } = useAuth();
    const currentFranchiseId = user?.franchiseId || user?.raw?.franchiseId || "";

    const [filterDate, setFilterDate] = useState(getTodayDate());
    const [shifts, setShifts] = useState<any[]>([]);
    const [selectedShift, setSelectedShift] = useState("");
    const [shiftDetails, setShiftDetails] = useState<any>(null);
    const [allStaff, setAllStaff] = useState<any[]>([]);
    const [assignedStaff, setAssignedStaff] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [loadingShifts, setLoadingShifts] = useState(false);
    const [branchDisplay, setBranchDisplay] = useState("");

    // Lấy tên chi nhánh để hiển thị cho đẹp
    useEffect(() => {
        if (currentFranchiseId) {
            http(`/api/franchise-service/franchises/${currentFranchiseId}`)
                .then((res: any) => {
                    const data = res?.result || res?.data || res;
                    const code = data?.code || data?.franchiseCode || "";
                    const name = data?.name || data?.franchiseName || "";
                    if (code && name) setBranchDisplay(`[${code}] ${name}`);
                    else if (code) setBranchDisplay(`[${code}]`);
                    else if (name) setBranchDisplay(name);
                    else setBranchDisplay(String(currentFranchiseId).substring(0, 8) + "...");
                })
                .catch(() => setBranchDisplay(String(currentFranchiseId).substring(0, 8) + "..."));
        }
    }, [currentFranchiseId]);

    // Load tất cả nhân viên của chi nhánh hiện tại
    useEffect(() => {
        if (currentFranchiseId) {
            getAllStaffs(currentFranchiseId as string).then(data => setAllStaff(data?.content || data || [])).catch(console.error);
        }
    }, [currentFranchiseId]);

    // Load danh sách ca làm việc theo ngày và chi nhánh
    useEffect(() => {
        if (!filterDate || filterDate.length !== 10) return;
        setLoadingShifts(true);
        getShiftsByDate(filterDate, currentFranchiseId as string)
            .then((shiftData: any) => {
                const list = (shiftData?.content || shiftData || []).filter((s: any) => s.status === "PREPARING" || s.status === "OPEN");
                setShifts(list);
                setSelectedShift("");
            })
            .catch(console.error)
            .finally(() => setLoadingShifts(false));
    }, [filterDate, currentFranchiseId]);

    // Load chi tiết nhân viên đã được gán vào ca đã chọn
    useEffect(() => {
        if (!selectedShift) { setShiftDetails(null); setAssignedStaff([]); return; }
        setShiftDetails(shifts.find(s => s.id === selectedShift));
        setLoading(true);
        fetchStaffByShift(selectedShift)
            .then(assigned => setAssignedStaff(assigned?.content || assigned || []))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [selectedShift, shifts]);

    const handleAssign = async (staffId: string) => {
        try {
            await assignStaffToShift(selectedShift, { staffId });
            const assigned = await fetchStaffByShift(selectedShift);
            setAssignedStaff(assigned?.content || assigned || []);
        } catch (err: any) { 
            alert("Error adding staff: " + (err.response?.data?.message || err.message)); 
        }
    };

    const assignedIds = assignedStaff.map(s => s.id || s.staffId);
    const availableStaff = allStaff.filter(s => !assignedIds.includes(s.id));

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><UserCheck className="text-amber-500" /> Assign Staff to Shift</h1>
                <p className="text-sm text-gray-500 mt-1">Assign employees to work shifts.</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-5">
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">1. Select Work Date</label>
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><CalendarDays className="h-5 w-5 text-amber-500" /></div>
                            <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none font-medium text-sm w-[200px]" />
                        </div>
                        <button onClick={() => setFilterDate(getTodayDate())} className="text-sm font-bold text-amber-600 bg-amber-50 px-3 py-2 rounded-lg hover:bg-amber-100 transition-colors">Today</button>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">2. Select Shift (Show Open/Preparing Shifts)</label>
                    <select
                        value={selectedShift}
                        onChange={(e) => setSelectedShift(e.target.value)}
                        disabled={loadingShifts || shifts.length === 0}
                        className="w-full md:w-1/2 border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-amber-500 font-medium disabled:bg-gray-50 disabled:text-gray-400"
                    >
                        <option value="">
                            {loadingShifts ? "Loading shifts..." : shifts.length === 0 ? `-- No available shifts on ${formatDateUI(filterDate)} --` : "-- Click to select shift --"}
                        </option>
                        {shifts.map((s, idx) => (
                            <option key={s.id || `shift-${idx}`} value={s.id}>
                                {formatTime(s.startTime)} - {formatTime(s.endTime)} | Status: {s.status}
                            </option>
                        ))}
                    </select>

                    {shiftDetails && (
                        <div className="mt-4 p-4 bg-amber-50 border border-amber-100 rounded-lg flex flex-wrap gap-6 text-sm">
                            <div className="flex items-center gap-2 text-amber-800"><Calendar size={16}/> <b>Date:</b> {formatDateUI(shiftDetails.date)}</div>
                            <div className="flex items-center gap-2 text-amber-800"><Clock size={16}/> <b>Time:</b> {formatTime(shiftDetails.startTime)} - {formatTime(shiftDetails.endTime)}</div>
                            <div className="flex items-center gap-2 text-amber-800"><MapPin size={16}/> <b>Branch:</b> {branchDisplay || shiftDetails.branchId}</div>
                        </div>
                    )}
                </div>
            </div>

            {selectedShift && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="bg-slate-50 px-5 py-4 border-b border-gray-200"><h2 className="font-bold text-gray-800">Available Staff ({availableStaff.length})</h2></div>
                        <div className="p-2 max-h-[500px] overflow-y-auto">
                            {availableStaff.length === 0 ? <p className="text-center text-gray-500 py-10 text-sm">No more staff available.</p> : availableStaff.map((staff, idx) => (
                                <div key={staff.id || `avail-${idx}`} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-lg border-b border-gray-50 last:border-0">
                                    <div>
                                        <p className="font-bold text-gray-900 text-sm flex items-center gap-2">{staff.name || staff.staffName} {renderGender(staff.gender)}</p>
                                        <p className="text-xs text-gray-500 mt-0.5">{staff.email || staff.staffCode || "No email yet"}</p>
                                    </div>
                                    <button onClick={() => handleAssign(staff.id)} className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white rounded-md text-xs font-bold transition-colors"><UserPlus size={14}/> Add</button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="bg-emerald-50 px-5 py-4 border-b border-emerald-100 flex justify-between items-center">
                            <h2 className="font-bold text-emerald-800">Assigned ({assignedStaff.length})</h2>
                            {loading && <span className="text-xs text-emerald-600 animate-pulse">Loading...</span>}
                        </div>
                        <div className="p-2 max-h-[500px] overflow-y-auto">
                            {assignedStaff.length === 0 ? <p className="text-center text-gray-500 py-10 text-sm">No one assigned to this shift yet.</p> : assignedStaff.map((staff, idx) => (
                                <div key={staff.id || staff.staffId || `assign-${idx}`} className="flex justify-between items-center p-3 bg-white hover:bg-emerald-50/30 rounded-lg border-b border-gray-50 last:border-0">
                                    <div>
                                        <p className="font-bold text-gray-900 text-sm flex items-center gap-2">{staff.name || staff.staffName || "Name unknown"} {renderGender(staff.gender)}</p>
                                        <p className="text-xs text-gray-500 mt-0.5">{staff.email || staff.staffCode || "No email yet"}</p>
                                    </div>
                                    <div className="flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold"><CheckCircle2 size={14}/> Assigned</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}