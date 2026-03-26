import { useEffect, useMemo, useState } from "react";
import { X, AlertCircle, CheckCircle, Loader } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { createAccount } from "../../../services/UserManagementService";
import { getAdminFranchises } from "../../../services/franchiseService";
import type { FranchiseSummary } from "../../../types/franchise";
import type { CreateAccountRequest } from "../../../types/user";

interface CreateCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  franchiseId: string;
  onSuccess?: () => void;
}

export function CreateCustomerModal({
  isOpen,
  onClose,
  franchiseId,
  onSuccess,
}: CreateCustomerModalProps) {
  type InternalRole =
    | "STAFF"
    | "MANAGER"
    | "SUPPLIER"
    | "INVENTORY_MANAGEMENT";

  const ROLE_OPTIONS: Array<{ value: InternalRole; label: string }> = useMemo(
    () => [
      { value: "STAFF", label: "Staff" },
      { value: "MANAGER", label: "Manager" },
      { value: "SUPPLIER", label: "Supplier" },
      { value: "INVENTORY_MANAGEMENT", label: "Inventory Management" },
    ],
    []
  );

  const requiresFranchise = (role: InternalRole) =>
    ["STAFF", "MANAGER", "SUPPLIER", "INVENTORY_MANAGEMENT"].includes(role);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [franchises, setFranchises] = useState<FranchiseSummary[]>([]);
  const [franchisesLoading, setFranchisesLoading] = useState(false);
  const [franchisesError, setFranchisesError] = useState<string | null>(null);

  const [formData, setFormData] = useState<CreateAccountRequest>({
    email: "",
    name: "",
    address: "",
    phone: "",
    franchiseId: franchiseId || undefined,
    roleName: "STAFF",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRoleChange = (nextRole: InternalRole) => {
    setError(null);
    setFormData((prev) => {
      const next: CreateAccountRequest = { ...prev, roleName: nextRole };

      if (requiresFranchise(nextRole)) {
        const existing = prev.franchiseId?.trim();
        const fallback = franchiseId?.trim();
        return { ...next, franchiseId: existing || fallback || undefined };
      }

      return { ...next, franchiseId: undefined };
    });
  };

  // Load franchises when modal opens (for the franchise dropdown).
  useEffect(() => {
    if (!isOpen) return;

    let mounted = true;
    const load = async () => {
      try {
        setFranchisesLoading(true);
        setFranchisesError(null);

        const resp = await getAdminFranchises();
        const list = Array.isArray((resp as any)?.data) ? (resp as any).data : resp;
        setFranchises((list && Array.isArray(list) ? (list as FranchiseSummary[]) : []) ?? []);
      } catch (e: any) {
        if (!mounted) return;
        setFranchisesError(e?.message || "Failed to load franchises");
        setFranchises([]);
      } finally {
        if (mounted) setFranchisesLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [isOpen]);

  // After franchises load, ensure current franchiseId exists in the dropdown.
  useEffect(() => {
    if (!isOpen) return;
    const role = formData.roleName as InternalRole;
    if (!requiresFranchise(role)) return;
    if (franchisesLoading) return;

    const current = formData.franchiseId?.trim();
    const exists = current ? franchises.some((f) => f.franchiseId === current) : false;

    if (current && exists) return;
    const first = franchises[0]?.franchiseId;
    if (first) {
      setFormData((prev) => ({ ...prev, franchiseId: first }));
    }
  }, [franchises, franchisesLoading, isOpen, formData.roleName, formData.franchiseId]);

  // ESC key handler to close modal
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, loading, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.email || !formData.name || !formData.phone) {
      setError("Please fill in all required fields (Email, Full Name, Phone)");
      return;
    }

    const role = formData.roleName as InternalRole;
    if (formData.roleName === "CUSTOMER") {
      setError("CUSTOMER role is not supported in this admin create flow.");
      return;
    }

    if (requiresFranchise(role)) {
      const selected = formData.franchiseId?.trim();
      if (!selected) {
        setError("Please select a franchise for this role.");
        return;
      }
    }

    try {
      setLoading(true);
      setError(null);
      
      const payload: CreateAccountRequest = {
        ...formData,
        franchiseId: requiresFranchise(role) ? formData.franchiseId : undefined,
      };

      const response = await createAccount(payload);
      
      console.log("[CreateCustomerModal] Response:", response);
      
      if (response.success) {
        setSuccess(true);
        setTimeout(() => {
          onSuccess?.();
          onClose();
          setFormData({
            email: "",
            name: "",
            address: "",
            phone: "",
            franchiseId: franchiseId || undefined,
            roleName: "STAFF",
          });
          setSuccess(false);
        }, 1500);
      } else {
        setError(response.message || "Failed to create account");
      }
    } catch (err: any) {
      console.error("[CreateCustomerModal] Error:", err);
      const errorMsg = err?.response?.data?.message ||
        err?.message ||
        "Error creating account";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Handle overlay click to close modal
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && !loading) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/10 backdrop-blur-md flex items-center justify-center z-[100000] !m-0"
      onClick={handleOverlayClick}
    >
      <div 
        className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Create New Account
          </h2>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-green-800">Account created successfully!</p>
            </div>
          )}

          {/* Form Fields */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email <span className="text-red-600">*</span>
            </label>
            <Input
              type="email"
              name="email"
              placeholder="user@example.com"
              value={formData.email}
              onChange={handleInputChange}
              disabled={loading || success}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name <span className="text-red-600">*</span>
            </label>
            <Input
              type="text"
              name="name"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleInputChange}
              disabled={loading || success}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone <span className="text-red-600">*</span>
            </label>
            <Input
              type="tel"
              name="phone"
              placeholder="+1 (555) 123-4567"
              value={formData.phone}
              onChange={handleInputChange}
              disabled={loading || success}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <Input
              type="text"
              name="address"
              placeholder="123 Main St"
              value={formData.address}
              onChange={handleInputChange}
              disabled={loading || success}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role
            </label>
            <select
              name="roleName"
              value={(formData.roleName as InternalRole) || "STAFF"}
              onChange={(e) => handleRoleChange(e.target.value as InternalRole)}
              disabled={loading || success}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-gray-50"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {requiresFranchise(formData.roleName as InternalRole) && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Franchise <span className="text-red-600">*</span>
              </label>
              <select
                name="franchiseId"
                value={formData.franchiseId || ""}
                onChange={(e) => {
                  const next = e.target.value;
                  setFormData((prev) => ({
                    ...prev,
                    franchiseId:
                      next && next.trim().length > 0 ? next : undefined,
                  }));
                }}
                disabled={franchisesLoading || loading || success}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-gray-50"
              >
                {franchisesLoading ? (
                  <option value="" disabled>
                    Loading franchises...
                  </option>
                ) : (
                  <>
                    <option value="" disabled>
                      Select a franchise
                    </option>
                    {franchises.map((f) => (
                      <option key={f.franchiseId} value={f.franchiseId}>
                        {f.franchiseName} ({f.franchiseCode})
                      </option>
                    ))}
                  </>
                )}
              </select>
              {franchisesError && (
                <p className="text-xs text-red-600 mt-1">{franchisesError}</p>
              )}
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>
          <Button
            onClick={handleSubmit}
            disabled={loading || success}
            className="flex-1 bg-amber-600 hover:bg-amber-700"
          >
            {loading && <Loader className="w-4 h-4 mr-2 animate-spin" />}
            {loading ? "Creating..." : success ? "Created!" : "Create Account"}
          </Button>
        </div>
      </div>
    </div>
  );
}
