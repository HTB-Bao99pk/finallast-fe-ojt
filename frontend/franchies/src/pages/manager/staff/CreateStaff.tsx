import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, UserPlus, Mail, Phone, MapPin, Calendar, Users } from "lucide-react";
import { toast } from "sonner";
import { createStaff as createStaffAPI } from "@/services/staffService";
import { apiUtils } from "@/api/axios";

const maxDob = () => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 18);
    return d.toISOString().slice(0, 10);
};

// Helper to get manager user ID from authentication context
const getManagerUserId = (): string | null => {
    try {
        // Try 'user' first (main auth storage key)
        const authUser = localStorage.getItem("user");
        if (authUser) {
            const user = JSON.parse(authUser);
            const userId = user?.id || user?.userId || user?.staffId || null;
            console.log("Found manager ID from 'user' key:", userId);
            return userId;
        }

        // Fallback to 'auth_user' if available
        const altAuthUser = localStorage.getItem("auth_user");
        if (altAuthUser) {
            const user = JSON.parse(altAuthUser);
            const userId = user?.id || user?.userId || user?.staffId || null;
            console.log("Found manager ID from 'auth_user' key:", userId);
            return userId;
        }

        console.warn("No auth user data found in localStorage");
    } catch (e) {
        console.error("Failed to get manager user ID:", e);
    }
    return null;
};

// Type definitions
interface FieldErrors {
    [key: string]: string;
}

export default function CreateStaff() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [branches, setBranches] = useState([]);
    const [loadingBranches, setLoadingBranches] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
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
                console.log("Branches API response:", response);
                const responseData = (response as any)?.data || (response as any)?.result || response;
                const branchList = responseData?.content || [];

                console.log("Branch list:", branchList);

                if (Array.isArray(branchList)) {
                    const mappedBranches = branchList.map((b: any) => ({
                        value: b.franchiseId,
                        label: `${b.franchiseName || b.name || "Unknown"} (${b.franchiseCode || b.id})`
                    }));
                    console.log("Mapped branches:", mappedBranches);
                    setBranches(mappedBranches);

                    // Set first branch as default if available
                    if (mappedBranches.length > 0) {
                        console.log("Setting default branch to:", mappedBranches[0].value);
                        setForm((prev) => ({
                            ...prev,
                            branchId: mappedBranches[0].value
                        }));
                    } else {
                        console.warn("No branches available");
                        toast.error("No branches available. Please contact administrator.");
                    }
                } else {
                    console.error("Branch list is not an array:", branchList);
                    toast.error("Failed to load branches");
                }
            } catch (err) {
                console.error("Failed to fetch branches:", err);
                toast.error("Failed to load branches");
            } finally {
                setLoadingBranches(false);
            }
        })();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        console.log("=== Create Staff Form Submitted ===");
        console.log("Form data:", form);

        // Validate form
        if (!form.branchId) {
            console.warn("Branch ID is empty");
            toast.error("Please select a branch");
            return;
        }

        if (!form.name || !form.email || !form.phone || !form.dateOfBirth) {
            console.warn("Missing required fields");
            toast.error("Please fill in all required fields");
            return;
        }

        setLoading(true);
        setFieldErrors({});
        setError(null);

        try {
            // Get manager user ID from auth context
            const managerUserId = getManagerUserId();
            console.log("Manager User ID:", managerUserId);
            if (!managerUserId) {
                console.error("Unable to get manager user ID");
                toast.error("Unable to determine your user ID. Please log in again.");
                setLoading(false);
                return;
            }

            // Prepare payload with all required fields matching backend StaffCreateRequest
            const payload = {
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                gender: form.gender.toUpperCase(),
                dateOfBirth: form.dateOfBirth, // Already in YYYY-MM-DD format from input
                managerUserId: managerUserId, // Include manager user ID
                branchId: form.branchId.trim(), // Include branch ID
            };

            console.log("Submitting staff payload:", JSON.stringify(payload, null, 2));
            const response = await createStaffAPI(payload);
            console.log("Staff creation response:", response);
            console.log("Staff created with ID:", response?.id || "Unknown");
            toast.success("Staff created successfully!");
            // Wait a moment for backend to process, then navigate
            setTimeout(() => {
                console.log("Navigating to staff list...");
                navigate("/manager/staff");
            }, 500);
        } catch (err: any) {
            console.error("=== Error creating staff ===");
            console.error("Error object:", err);
            console.error("Error details:", {
                status: err?.response?.status,
                statusText: err?.response?.statusText,
                data: err?.response?.data,
                message: err?.message,
            });
            console.error("Full error object:", err);

            // Handle validation errors from backend
            if (err?.response?.status === 400 && err?.response?.data?.fieldErrors) {
                setFieldErrors(err.response.data.fieldErrors);
                const errorMessages = Object.entries(err.response.data.fieldErrors)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(", ");
                toast.error(errorMessages || "Please check your input and try again.");
            } else if (err?.result && typeof err.result === "object") {
                setFieldErrors(err.result);
                const errorMessages = Object.values(err.result).join(", ");
                toast.error(errorMessages || "Failed to create staff. Please check your input.");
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
                    <p className="text-sm text-gray-500">Add new employee to your branch.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
                {error && (
                    <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-lg text-sm font-medium">
                        ? {error}
                    </div>
                )}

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
                        <label className={labelCls}>Email <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-2.5 text-gray-400" size={17} />
                            <input name="email" type="email" required value={form.email} onChange={handleChange} className={inputCls} placeholder="abc@gmail.com" />
                        </div>
                        {fieldErrors.email && <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.email}</p>}
                    </div>
                    <div className="col-span-2 md:col-span-1">
                        <label className={labelCls}>Phone Number <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-2.5 text-gray-400" size={17} />
                            <input
                                name="phone"
                                required
                                value={form.phone}
                                onChange={handleChange}
                                className={inputCls}
                                placeholder="09xxxxxxxx"
                                maxLength={10}
                                onInput={(e) => {
                                    const target = e.target as HTMLInputElement;
                                    target.value = target.value.replace(/\D/g, "");
                                    setForm({ ...form, phone: target.value });
                                }}
                            />
                        </div>
                        <p className="text-xs text-gray-400 mt-1">Format: 03/05/07/08/09xxxxxxxx</p>
                        {fieldErrors.phone && <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.phone}</p>}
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
                                <select
                                    name="branchId"
                                    value={form.branchId}
                                    onChange={handleChange}
                                    required
                                    className={`${inputCls} bg-white appearance-none`}
                                >
                                    <option value="">Select a branch</option>
                                    {branches.map((b) => (
                                        <option key={b.value} value={b.value}>{b.label}</option>
                                    ))}
                                </select>
                            )}
                            {!form.branchId && <p className="text-xs text-red-500 font-medium mt-1">Branch is required</p>}
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                    <button type="button" onClick={() => navigate(-1)} className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                        Cancel
                    </button>
                    <button type="submit" disabled={loading} className="px-5 py-2.5 text-sm font-bold bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 transition-colors">
                        {loading ? "Saving..." : "Create Staff"}
                    </button>
                </div>
            </form>
        </div>
    );
}

