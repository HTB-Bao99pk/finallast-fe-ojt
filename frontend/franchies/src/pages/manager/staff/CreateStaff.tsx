import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, UserPlus, Mail, Phone, MapPin, Calendar, Users, Lock } from "lucide-react";
import { toast } from "sonner";
import { createManagerStaff } from "@/services/managerStaffService";
import { apiUtils } from "@/api/axios";

const maxDob = () => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 18);
    return d.toISOString().slice(0, 10);
};

export default function CreateStaff() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [branches, setBranches] = useState<any[]>([]);
    const [loadingBranches, setLoadingBranches] = useState(true);
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    
    // Đã thêm trường password và address để gọi auth-service
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "", // Thêm password cho Auth
        phone: "",
        address: "",  // Thêm address cho Auth
        branchId: "",
        dateOfBirth: "",
        gender: "MALE",
    });

    // Fetch branches on mount
    useEffect(() => {
        (async () => {
            try {
                setLoadingBranches(true);
                const response = await apiUtils.get("/api/franchise-service/franchises/manager");
                const responseData = (response as any)?.data || (response as any)?.result || response;
                const branchList = responseData?.content || [];

                if (Array.isArray(branchList)) {
                    const mappedBranches = branchList.map((b: any) => ({
                        value: b.franchiseId || b.id,
                        label: `${b.franchiseName || b.name || "Unknown"} (${b.franchiseCode || b.id})`
                    }));
                    setBranches(mappedBranches);

                    if (mappedBranches.length > 0) {
                        setForm((prev) => ({ ...prev, branchId: mappedBranches[0].value }));
                    } else {
                        toast.error("No branches available. Please contact administrator.");
                    }
                }
            } catch (err) {
                console.error("Failed to fetch branches:", err);
                toast.error("Failed to load branches");
            } finally {
                setLoadingBranches(false);
            }
        })();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // 1. Validate form
        if (!form.branchId) return toast.error("Please select a branch");
        if (!form.name || !form.email || !form.phone || !form.password || !form.dateOfBirth) {
            return toast.error("Please fill in all required fields");
        }

        setLoading(true);
        setFieldErrors({});

        try {
            // =====================================================================
            // TẠO TÀI KHOẢN STAFF VIA MANAGER SERVICE
            // =====================================================================
            console.log("🔐 Creating staff account with form data:", {
                name: form.name,
                email: form.email,
                branchId: form.branchId,
                phone: form.phone,
            });
            
            const response = await createManagerStaff({
                name: form.name.trim(),
                email: form.email.trim(),
                password: form.password,
                address: form.address.trim(),
                phone: form.phone.trim(),
                franchiseId: form.branchId.trim(),
                gender: form.gender,
                dateOfBirth: form.dateOfBirth,
                roleName: "STAFF",
            });
            
            // Kiểm tra response thành công
            const responseData = response?.data || response?.result || response;
            console.log("✅ Full response from API:", response);
            console.log("📦 Extracted response data:", responseData);

            if (!responseData) {
                throw new Error("Tạo tài khoản không thành công. Vui lòng thử lại!");
            }

            // Validate that the response has necessary fields
            console.log("📋 Response has ID:", !!responseData?.id || !!responseData?.user?.id);
            console.log("📊 Response keys:", Object.keys(responseData));

            toast.success("✅ Tạo tài khoản nhân viên thành công! Chờ 3 giây để backend xử lý...");
            
            // Add a longer delay (3 seconds) to ensure backend persists and syncs data
            // This gives shift-service time to receive and index the new staff
            setTimeout(() => {
                console.log("🔄 Redirecting to staff list after 3s sync delay...");
                navigate("/manager/staff", { replace: true });
            }, 3000);

        } catch (err: any) {
            console.error("Lỗi quá trình tạo Staff:", err);
            
            // Handle validation errors from backend
            if (err?.response?.status === 400 && err?.response?.data?.fieldErrors) {
                setFieldErrors(err.response.data.fieldErrors);
                toast.error("Please check your input and try again.");
            } else if (err?.response?.data?.message) {
                toast.error(err.response.data.message);
            } else if (err?.message) {
                toast.error(err.message);
            } else {
                toast.error("Failed to create staff. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    const inputCls = "w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-amber-400 transition-all text-sm";
    const labelCls = "block text-sm font-medium text-gray-700 mb-2";

    return (
        <div className="max-w-2xl mx-auto space-y-6 pb-10">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                    <ArrowLeft size={20} className="text-gray-600" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Add New Staff</h1>
                    <p className="text-sm text-gray-500">Tạo tài khoản và hồ sơ làm việc cho nhân viên.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
                
                <div className="grid grid-cols-2 gap-6">
                    <div className="col-span-2 md:col-span-1">
                        <label className={labelCls}>Full Name <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <UserPlus className="absolute left-3 top-2.5 text-gray-400" size={17} />
                            <input name="name" required value={form.name} onChange={handleChange} className={inputCls} placeholder="Nguyen Van A" />
                        </div>
                    </div>
                    <div className="col-span-2 md:col-span-1">
                        <label className={labelCls}>Gender <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Users className="absolute left-3 top-2.5 text-gray-400" size={17} />
                            <select name="gender" required value={form.gender} onChange={handleChange} className={`${inputCls} bg-white appearance-none`}>
                                <option value="MALE">Male</option>
                                <option value="FEMALE">Female</option>
                                <option value="OTHER">Other</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div className="col-span-2 md:col-span-1">
                        <label className={labelCls}>Email (Dùng đăng nhập) <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-2.5 text-gray-400" size={17} />
                            <input name="email" type="email" required value={form.email} onChange={handleChange} className={inputCls} placeholder="abc@gmail.com" />
                        </div>
                        {fieldErrors.email && <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.email}</p>}
                    </div>
                    <div className="col-span-2 md:col-span-1">
                        <label className={labelCls}>Mật khẩu khởi tạo <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-2.5 text-gray-400" size={17} />
                            <input name="password" type="password" required value={form.password} onChange={handleChange} className={inputCls} placeholder="Ít nhất 6 ký tự" minLength={6} />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div className="col-span-2 md:col-span-1">
                        <label className={labelCls}>Phone Number <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-2.5 text-gray-400" size={17} />
                            <input
                                name="phone" required value={form.phone} onChange={handleChange} className={inputCls} placeholder="09xxxxxxxx" maxLength={10}
                                onInput={(e) => {
                                    const target = e.target as HTMLInputElement;
                                    target.value = target.value.replace(/\D/g, "");
                                    setForm({ ...form, phone: target.value });
                                }}
                            />
                        </div>
                        {fieldErrors.phone && <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.phone}</p>}
                    </div>
                    <div className="col-span-2 md:col-span-1">
                        <label className={labelCls}>Địa chỉ</label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-2.5 text-gray-400" size={17} />
                            <input name="address" type="text" value={form.address} onChange={handleChange} className={inputCls} placeholder="Nhập địa chỉ..." />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div className="col-span-2 md:col-span-1">
                        <label className={labelCls}>Date of Birth <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-2.5 text-gray-400" size={17} />
                            <input name="dateOfBirth" type="date" required value={form.dateOfBirth} onChange={handleChange} max={maxDob()} className={inputCls} />
                        </div>
                        <p className="text-xs text-gray-400 mt-1">Must be 18 years old or older</p>
                    </div>
                    <div className="col-span-2 md:col-span-1">
                        <label className={labelCls}>Branch <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-2.5 text-gray-400" size={17} />
                            {loadingBranches ? (
                                <select disabled className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg appearance-none bg-gray-100 text-gray-500 cursor-not-allowed font-medium text-sm">
                                    <option>Loading branches...</option>
                                </select>
                            ) : (
                                <select name="branchId" value={form.branchId} onChange={handleChange} required className={`${inputCls} bg-white appearance-none`}>
                                    {branches.length === 0 && <option value="">Select a branch</option>}
                                    {branches.map((b) => (
                                        <option key={b.value} value={b.value}>{b.label}</option>
                                    ))}
                                </select>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                    <button type="button" onClick={() => navigate(-1)} className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                        Cancel
                    </button>
                    <button type="submit" disabled={loading} className="px-5 py-2.5 text-sm font-bold bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 transition-colors">
                        {loading ? "Processing..." : "Create Account & Staff"}
                    </button>
                </div>
            </form>
        </div>
    );
}