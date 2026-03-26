import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CalendarPlus, Clock, MapPin, Layers, PlusCircle, Trash2, CalendarDays } from "lucide-react";
import { http } from "../../../utils/axiosClient";
import { useAuth } from "../../../context/AuthContext";
import { resolveManagerBranchContext } from "../../../services/managerBranchService";

async function createShiftApi(payload: any) {
    return http('/shifts', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export default function CreateShift() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const authFranchiseId = user?.franchiseId || user?.raw?.franchiseId || "";
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [mode, setMode] = useState("single");
    
    const [branchInfo, setBranchInfo] = useState<{ id: string; displayName: string } | null>(null);
    const [isBranchActive, setIsBranchActive] = useState<boolean | null>(null);

    const [singleData, setSingleData] = useState({
        date: "",
        startTime: "",
        endTime: "",
        branchId: "" 
    });

    const [bulkData, setBulkData] = useState({
        startDate: "",
        endDate: "",
        branchId: "",
        shifts: [{ startTime: "07:00", endTime: "12:00" }]
    });

    // Fetch thông tin Franchise
    useEffect(() => {
        const fetchBranchInfo = async () => {
            try {
                const branchContext = await resolveManagerBranchContext(authFranchiseId as string);
                if (!branchContext?.branchId) {
                    setBranchInfo(null);
                    setSingleData(prev => ({ ...prev, branchId: "" }));
                    setBulkData(prev => ({ ...prev, branchId: "" }));
                    setIsBranchActive(false);
                    setError("Tài khoản của bạn chưa được cấp chi nhánh hợp lệ.");
                    return;
                }

                setBranchInfo({
                    id: branchContext.branchId,
                    displayName: branchContext.displayName || branchContext.branchId,
                });
                setSingleData(prev => ({ ...prev, branchId: branchContext.branchId }));
                setBulkData(prev => ({ ...prev, branchId: branchContext.branchId }));
                setIsBranchActive(branchContext.isActive);

                if (!branchContext.isActive) {
                    setError("Chi nhánh của bạn chưa được kích hoạt (Hợp đồng chưa Active). Bạn không thể tạo ca làm việc lúc này.");
                    return;
                }

                setError(null);
            } catch {
                setIsBranchActive(false);
                setError("Chi nhánh không tồn tại hoặc chưa thiết lập xong. Bạn không thể tạo ca làm việc.");
            }
        };

        fetchBranchInfo();
    }, [authFranchiseId]);

    const handleSingleChange = (e: any) => {
        setSingleData({ ...singleData, [e.target.name]: e.target.value });
    };

    const handleSingleSubmit = async (e: any) => {
        e.preventDefault();
        if (isBranchActive === false) return setError("Chi nhánh chưa được kích hoạt!");
        const bId = singleData.branchId;
        if (!bId) return setError("Vui lòng chọn chi nhánh!");
        setLoading(true); setError(null);
        try {
            await createShiftApi({
                date: singleData.date,
                startTime: singleData.startTime + ":00",
                endTime: singleData.endTime + ":00",
                branchId: bId
            });
            alert("Shift created successfully!");
            navigate("/manager/shifts");
        } catch (err: any) {
            setError(err?.response?.data?.message || err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleBulkChange = (e: any) => {
        setBulkData({ ...bulkData, [e.target.name]: e.target.value });
    };

    const handleShiftTimeChange = (index: number, field: string, value: string) => {
        const newShifts = [...bulkData.shifts] as any;
        newShifts[index][field] = value;
        setBulkData({ ...bulkData, shifts: newShifts });
    };

    const addShiftTime = () => {
        setBulkData({ ...bulkData, shifts: [...bulkData.shifts, { startTime: "", endTime: "" }] });
    };

    const removeShiftTime = (index: number) => {
        const newShifts = bulkData.shifts.filter((_, i) => i !== index);
        setBulkData({ ...bulkData, shifts: newShifts });
    };

    const getDatesBetween = (start: string, end: string) => {
        const dates = [];
        let curr = new Date(start);
        const endDate = new Date(end);
        while (curr <= endDate) {
            dates.push(curr.toISOString().split('T')[0]);
            curr.setDate(curr.getDate() + 1);
        }
        return dates;
    };

    const handleBulkSubmit = async (e: any) => {
        e.preventDefault();
        if (isBranchActive === false) return setError("Chi nhánh chưa được kích hoạt!");
        const bId = bulkData.branchId;
        if (!bId) return setError("Vui lòng chọn chi nhánh!");
        if (bulkData.shifts.length === 0) return setError("Please add at least 1 time slot for the shift!");
        if (new Date(bulkData.startDate) > new Date(bulkData.endDate)) return setError("Start date cannot be greater than end date!");
        
        setLoading(true); setError(null);
        try {
            const dates = getDatesBetween(bulkData.startDate, bulkData.endDate);
            const promises = [];
            for (const date of dates) {
                for (const shift of bulkData.shifts) {
                    if (shift.startTime && shift.endTime) {
                        promises.push(createShiftApi({ 
                            date, 
                            startTime: shift.startTime + ":00", 
                            endTime: shift.endTime + ":00", 
                            branchId: bId 
                        }));
                    }
                }
            }
            await Promise.all(promises);
            alert(`Successfully created ${promises.length} shifts!`);
            navigate("/manager/shifts");
        } catch (err: any) {
            setError("Error occurred during bulk creation: " + (err?.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    // UI Select Branch
    const BranchSelect = ({ name, value, onChange }: any) => (
        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-gray-400" />
            </div>
            <select
                name={name}
                value={value}
                onChange={onChange}
                required
                disabled={isBranchActive === false}
                className={`w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg outline-none appearance-none font-bold text-gray-800 ${isBranchActive === false ? 'bg-gray-100 cursor-not-allowed text-gray-500' : 'bg-white focus:ring-2 focus:ring-amber-500 cursor-pointer'}`}
            >
                {branchInfo ? (
                    <option value={branchInfo.id}>{branchInfo.displayName}</option>
                ) : (
                    <option value="">{isBranchActive === false ? "Chi nhánh không khả dụng" : "Đang tải dữ liệu chi nhánh..."}</option>
                )}
            </select>
        </div>
    );

    return (
        <div className="max-w-3xl mx-auto space-y-6 pb-10">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                    <ArrowLeft className="h-5 w-5 text-gray-600" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Create New Shift</h1>
                    <p className="text-sm text-gray-500">Create new work shifts for employees.</p>
                </div>
            </div>

            <div className="bg-gradient-to-r from-amber-50 to-yellow-50 p-4 rounded-xl border border-amber-200 mb-4 flex items-center gap-3">
                <MapPin className="text-amber-600 shrink-0" size={20} />
                <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Working Branch</p>
                    <p className="text-sm font-bold text-gray-900">{branchInfo?.displayName || "N/A"}</p>
                </div>
            </div>

            <div className="flex bg-gray-100 p-1 rounded-xl">
                <button onClick={() => { setMode("single"); setError(null); }} className={`flex-1 py-2.5 text-sm font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${mode === "single" ? "bg-white text-amber-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                    <CalendarPlus size={18} /> Create Single Shift
                </button>
                <button onClick={() => { setMode("bulk"); setError(null); }} className={`flex-1 py-2.5 text-sm font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${mode === "bulk" ? "bg-white text-amber-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                    <Layers size={18} /> Create Auto Schedule (Week/Month)
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                {error && <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded-r-lg font-medium">{error}</div>}

                {mode === "single" && (
                    <form onSubmit={handleSingleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Shift Date <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><CalendarPlus className="h-5 w-5 text-gray-400" /></div>
                                <input type="date" name="date" required disabled={isBranchActive === false} value={singleData.date} onChange={handleSingleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none disabled:bg-gray-100" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Start Time <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Clock className="h-5 w-5 text-gray-400" /></div>
                                    <input type="time" name="startTime" required disabled={isBranchActive === false} value={singleData.startTime} onChange={handleSingleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none disabled:bg-gray-100" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">End Time <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Clock className="h-5 w-5 text-gray-400" /></div>
                                    <input type="time" name="endTime" required disabled={isBranchActive === false} value={singleData.endTime} onChange={handleSingleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none disabled:bg-gray-100" />
                                </div>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Branch <span className="text-red-500">*</span></label>
                            <BranchSelect name="branchId" value={singleData.branchId} onChange={handleSingleChange} />
                        </div>
                        <div className="pt-4 border-t border-gray-100 flex justify-end">
                            <button type="submit" disabled={loading || isBranchActive === false} className={`px-6 py-2.5 text-sm font-bold text-white rounded-lg transition-colors w-full md:w-auto ${loading || isBranchActive === false ? 'bg-gray-400 cursor-not-allowed opacity-70' : 'bg-amber-600 hover:bg-amber-700'}`}>
                                {loading ? "Creating..." : "Create Single Shift"}
                            </button>
                        </div>
                    </form>
                )}

                {mode === "bulk" && (
                    <form onSubmit={handleBulkSubmit} className="space-y-6">
                        <div className="p-4 bg-amber-50 border border-amber-100 rounded-lg flex items-start gap-3">
                            <CalendarDays className="text-amber-600 mt-0.5 shrink-0" size={20} />
                            <p className="text-sm text-amber-800 leading-relaxed">
                                <b>Instructions:</b> Select time period. Then set time slots for shifts each day. The system will automatically duplicate the schedule for all days.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">From Date <span className="text-red-500">*</span></label>
                                <input type="date" name="startDate" required disabled={isBranchActive === false} value={bulkData.startDate} onChange={handleBulkChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none disabled:bg-gray-100" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">To Date <span className="text-red-500">*</span></label>
                                <input type="date" name="endDate" required disabled={isBranchActive === false} value={bulkData.endDate} onChange={handleBulkChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none disabled:bg-gray-100" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Branch <span className="text-red-500">*</span></label>
                            <BranchSelect name="branchId" value={bulkData.branchId} onChange={handleBulkChange} />
                        </div>
                        <div className="space-y-4">
                            <label className="block text-sm font-bold text-gray-700">Time Slots per Day</label>
                            {bulkData.shifts.map((shift, idx) => (
                                <div key={idx} className="flex flex-wrap md:flex-nowrap items-center gap-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
                                    <div className="flex-1 min-w-[120px]">
                                        <label className="block text-xs font-semibold text-gray-500 mb-1">Start Time</label>
                                        <input type="time" required disabled={isBranchActive === false} value={shift.startTime} onChange={(e) => handleShiftTimeChange(idx, "startTime", e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:border-amber-500 disabled:bg-gray-100" />
                                    </div>
                                    <div className="flex-1 min-w-[120px]">
                                        <label className="block text-xs font-semibold text-gray-500 mb-1">End Time</label>
                                        <input type="time" required disabled={isBranchActive === false} value={shift.endTime} onChange={(e) => handleShiftTimeChange(idx, "endTime", e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:border-amber-500 disabled:bg-gray-100" />
                                    </div>
                                    <div className="pt-5">
                                        <button type="button" onClick={() => removeShiftTime(idx)} disabled={bulkData.shifts.length === 1 || isBranchActive === false} className="p-2 text-red-500 hover:bg-red-100 rounded-lg disabled:opacity-30 transition-colors">
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            <button type="button" onClick={addShiftTime} disabled={isBranchActive === false} className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-4 py-2 rounded-lg transition-colors disabled:opacity-50">
                                <PlusCircle size={18} /> Add another shift in the day
                            </button>
                        </div>
                        <div className="pt-6 border-t border-gray-100 flex justify-end">
                            <button type="submit" disabled={loading || isBranchActive === false} className={`px-6 py-3 text-sm font-bold text-white rounded-lg transition-colors w-full md:w-auto shadow-md ${loading || isBranchActive === false ? 'bg-gray-400 cursor-not-allowed opacity-70' : 'bg-amber-600 hover:bg-amber-700'}`}>
                                {loading ? "Creating bulk schedule..." : "Generate Bulk Shifts"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
