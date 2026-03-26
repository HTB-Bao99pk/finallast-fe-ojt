import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CalendarPlus, Clock, MapPin } from "lucide-react";
import { http } from "../../../utils/axiosClient";
import { useAuth } from "../../../context/AuthContext";
import { resolveManagerBranchContext } from "../../../services/managerBranchService";

async function getShiftById(id: string) {
    return http(`/shifts/${id}`);
}

// Hàm cập nhật không dùng logic getLoggedInBranchId cũ nữa
async function updateShiftApi(id: string, payload: any) {
    return http(`/shifts/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

export default function UpdateShift() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    // Lấy franchiseId từ Context
    const authFranchiseId = user?.franchiseId || user?.raw?.franchiseId || "";

    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [branchDisplay, setBranchDisplay] = useState("Đang tải thông tin chi nhánh...");
    const [currentBranchId, setCurrentBranchId] = useState("");
    const [isBranchActive, setIsBranchActive] = useState<boolean | null>(null);

    const [formData, setFormData] = useState({
        date: "",
        startTime: "",
        endTime: "",
        branchId: ""
    });

    // Fetch để lấy mã code và tên của chi nhánh
    useEffect(() => {
        let mounted = true;

        const fetchBranchInfo = async () => {
            const branchContext = await resolveManagerBranchContext(authFranchiseId as string);
            if (!mounted) return;

            if (!branchContext?.branchId) {
                setCurrentBranchId("");
                setIsBranchActive(false);
                setError("Chi nhánh không tồn tại. Bạn không thể cập nhật ca làm việc.");
                setBranchDisplay("Chi nhánh không tồn tại");
                return;
            }

            setCurrentBranchId(branchContext.branchId);
            setBranchDisplay(branchContext.displayName || `${branchContext.branchId.substring(0, 8)}...`);
            setIsBranchActive(branchContext.isActive);

            if (!branchContext.isActive) {
                setError("Chi nhánh chưa được kích hoạt. Bạn không thể cập nhật ca làm việc.");
            } else {
                setError(null);
            }
        };

        fetchBranchInfo();
        return () => {
            mounted = false;
        };
    }, [authFranchiseId]);

    const shortenId = (uuid: string) => {
        if (!uuid) return "";
        return uuid.length > 8 ? `SH-${uuid.substring(0, 5).toUpperCase()}` : uuid;
    };

    const formatTimeForInput = (time: any) => {
        if (!time) return "";
        if (typeof time === "string") return time.substring(0, 5);
        if (Array.isArray(time)) return `${String(time[0]).padStart(2, '0')}:${String(time[1] || 0).padStart(2, '0')}`;
        return "";
    };

    useEffect(() => {
        const fetchShift = async () => {
            try {
                const data: any = await getShiftById(id as string);
                if (currentBranchId && data?.branchId && data.branchId !== currentBranchId) {
                    setError("Bạn không có quyền chỉnh sửa ca làm việc của chi nhánh khác.");
                    setIsBranchActive(false);
                }

                setFormData({
                    date: data.date,
                    startTime: formatTimeForInput(data.startTime),
                    endTime: formatTimeForInput(data.endTime),
                    branchId: currentBranchId || data.branchId || ""
                });
            } catch (err) {
                console.error("Error loading shift data:", err);
                setError("Could not load shift data.");
            } finally {
                setInitialLoading(false);
            }
        };
        if (id) fetchShift();
    }, [id, currentBranchId]);

    const handleChange = (e: any) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        if (isBranchActive === false) return setError("Chi nhánh không khả dụng!");
        if (!currentBranchId) return setError("Không tìm thấy chi nhánh của tài khoản manager.");

        if (formData.startTime >= formData.endTime) {
            setError("End Time must be after Start Time!");
            return;
        }
        setLoading(true);
        setError(null);
        try {
            await updateShiftApi(id as string, {
                date: formData.date,
                startTime: formData.startTime.length === 5 ? formData.startTime + ":00" : formData.startTime,
                endTime: formData.endTime.length === 5 ? formData.endTime + ":00" : formData.endTime,
                branchId: currentBranchId
            });
            alert("Shift updated successfully!");
            navigate("/manager/shifts");
        } catch (err: any) {
            alert("Error updating: " + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    if (initialLoading) return <div className="p-10 text-center text-gray-500">Loading shift data...</div>;

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                    <ArrowLeft className="h-5 w-5 text-gray-600" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        Update Shift <span className="text-amber-600">{shortenId(id as string)}</span>
                    </h1>
                    <p className="text-sm text-gray-500">Modify the schedule for this shift.</p>
                </div>
            </div>

            <div className="bg-gradient-to-r from-amber-50 to-yellow-50 p-4 rounded-xl border border-amber-200 mb-4 flex items-center gap-3">
                <MapPin className="text-amber-600 shrink-0" size={20} />
                <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Branch</p>
                    <p className="text-sm font-bold text-gray-900">{branchDisplay}</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                {error && <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded-r-lg font-medium">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Shift Date <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><CalendarPlus className="h-5 w-5 text-blue-500" /></div>
                            <input type="date" name="date" required disabled={isBranchActive === false} value={formData.date} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none disabled:bg-gray-100" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Start Time <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Clock className="h-5 w-5 text-emerald-500" /></div>
                                <input type="time" name="startTime" required disabled={isBranchActive === false} value={formData.startTime} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none disabled:bg-gray-100" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">End Time <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Clock className="h-5 w-5 text-rose-500" /></div>
                                <input type="time" name="endTime" required disabled={isBranchActive === false} value={formData.endTime} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none disabled:bg-gray-100" />
                            </div>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Branch</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><MapPin className="h-5 w-5 text-amber-500" /></div>
                            {/* Đã cập nhật hiển thị mã Code và tên thay vì ID tĩnh */}
                            <input 
                                type="text" 
                                value={branchDisplay} 
                                readOnly 
                                disabled 
                                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800 font-semibold cursor-not-allowed focus:outline-none" 
                            />
                        </div>
                        <p className="text-xs text-gray-400 mt-1.5 ml-1">* Branch is locked for Franchise Manager account</p>
                    </div>
                    <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                        <button type="button" onClick={() => navigate(-1)} className="px-5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">Cancel</button>
                        <button type="submit" disabled={loading || isBranchActive === false} className={`px-5 py-2 text-sm font-medium text-white rounded-lg transition-colors ${loading || isBranchActive === false ? 'bg-gray-400 cursor-not-allowed' : 'bg-amber-600 hover:bg-amber-700'}`}>
                            {loading ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
