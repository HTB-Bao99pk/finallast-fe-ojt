import { useState, useEffect } from "react";
import { Loader2, Calendar, RefreshCw } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

async function getStaffAttendanceHistory(staffId, month, year, date) {
    const q = new URLSearchParams();
    if (month) q.append('month', parseInt(month, 10));
    if (year) q.append('year', parseInt(year, 10));
    if (date) q.append('exactDate', date);
    const res = await fetch(`/api/attendance-reports/staff/${staffId}?${q.toString()}`, {
        headers: { 'Content-Type': 'application/json', 'X-User-Id': 'admin_01', 'USER': 'admin_01' },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data.result ?? data;
}

export default function StaffAttendanceView() {
    const { user } = useAuth();
    const staffId = user?.staffId || "9aaa658f-df12-4a5d-a6d6-77989a2df312";

    const [attendances, setAttendances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterMonth, setFilterMonth] = useState(new Date().toISOString().slice(0, 7));

    useEffect(() => { fetchMyAttendance(); }, [filterMonth]);

    const fetchMyAttendance = async () => {
        try {
            setLoading(true);
            const [year, month] = filterMonth.split("-");
            const response = await getStaffAttendanceHistory(staffId, month, year);
            setAttendances(response || []);
        } catch (error) {
            console.error("Error loading attendance:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <h1 className="text-2xl font-bold text-gray-900">My Attendance History</h1>

                <div className="flex items-center gap-3">
                    <button onClick={fetchMyAttendance} disabled={loading} className="flex items-center gap-2 px-3 py-2 bg-white text-gray-600 hover:text-red-600 border border-gray-200 hover:border-red-200 rounded-xl shadow-sm transition-all">
                        <RefreshCw size={18} className={loading ? "animate-spin text-red-600" : ""} />
                        <span className="text-sm font-bold hidden sm:inline">Refresh</span>
                    </button>
                    <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-gray-200 shadow-sm">
                        <Calendar className="text-gray-400" size={18} />
                        <input type="month" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} className="bg-transparent text-sm font-medium text-gray-700 outline-none cursor-pointer" />
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-10"><Loader2 className="animate-spin text-red-600 h-8 w-8" /></div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 uppercase tracking-wider text-[11px] font-bold">
                        <tr>
                            <th className="p-4">Date</th>
                            <th className="p-4">Shift</th>
                            <th className="p-4">Check-in</th>
                            <th className="p-4">Check-out</th>
                            <th className="p-4">Status</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                        {attendances.length === 0 ? (
                            <tr><td colSpan="5" className="p-8 text-center text-gray-500">No attendance data for this month.</td></tr>
                        ) : (
                            attendances.map((record, index) => {
                                const dateDisplay = record.date || "N/A";
                                const startStr = record.startTime ? record.startTime.slice(0, 5) : "--:--";
                                const endStr = record.endTime ? record.endTime.slice(0, 5) : "--:--";
                                const shiftDisplay = `Shift ${startStr} - ${endStr}`;

                                const addMinutesToTime = (timeStr, minutesToAdd) => {
                                    if (!timeStr || timeStr === "--:--") return "--:--";
                                    const [h, m] = timeStr.split(':').map(Number);
                                    const dateObj = new Date();
                                    dateObj.setHours(h, m + minutesToAdd, 0);
                                    return dateObj.toTimeString().slice(0, 5);
                                };

                                const rawStatus = String(record.attendanceStatus || "PENDING").toUpperCase();
                                let statusDisplay = rawStatus;
                                let badgeClass = "bg-gray-100 text-gray-700";
                                let checkInDisplay = startStr;
                                let checkOutDisplay = endStr;

                                if (rawStatus.includes('ON_TIME') || rawStatus.includes('PRESENT')) {
                                    badgeClass = "bg-green-100 text-green-700"; statusDisplay = "ON TIME";
                                } else if (rawStatus.includes('EARLY') || rawStatus.includes('LEFT')) {
                                    badgeClass = "bg-yellow-100 text-yellow-700";
                                    const mins = record.earlyLeaveMinutes || 0;
                                    statusDisplay = mins ? `EARLY LEAVE (${mins}m)` : "EARLY LEAVE";
                                    checkOutDisplay = addMinutesToTime(endStr, -mins);
                                } else if (rawStatus.includes('LATE')) {
                                    badgeClass = "bg-orange-100 text-orange-700";
                                    const mins = record.lateMinutes || 0;
                                    statusDisplay = mins ? `LATE (${mins}m)` : "LATE";
                                    checkInDisplay = addMinutesToTime(startStr, mins);
                                } else if (rawStatus.includes('ABSENT')) {
                                    badgeClass = "bg-red-100 text-red-700"; statusDisplay = "ABSENT";
                                    checkInDisplay = "--:--"; checkOutDisplay = "--:--";
                                }
                                if (rawStatus === "PENDING" || rawStatus === "UNDEFINED") {
                                    checkInDisplay = "--:--"; checkOutDisplay = "--:--"; statusDisplay = "NOT MARKED";
                                }

                                return (
                                    <tr key={record.shiftId || index} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4 font-bold text-gray-900 whitespace-nowrap">{dateDisplay}</td>
                                        <td className="p-4 text-gray-600 font-bold text-xs whitespace-nowrap">{shiftDisplay}</td>
                                        <td className="p-4 text-gray-700 font-medium">{checkInDisplay}</td>
                                        <td className="p-4 text-gray-700 font-medium">{checkOutDisplay}</td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider ${badgeClass} whitespace-nowrap`}>
                                                {statusDisplay}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
