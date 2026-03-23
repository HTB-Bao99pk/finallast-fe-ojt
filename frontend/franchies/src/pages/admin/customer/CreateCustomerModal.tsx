import { useState, useEffect } from "react";
import { X, AlertCircle, CheckCircle, Loader } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { createAccount } from "../../../features/auth/api/userManagementApi";
import type { CreateAccountRequest } from "../../../types/user.types";

interface CreateCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  franchiseId: string;
  onSuccess?: (newCustomer: any) => void;
}

export function CreateCustomerModal({
  isOpen,
  onClose,
  franchiseId,
  onSuccess,
}: CreateCustomerModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<CreateAccountRequest>({
    email: "",
    name: "",
    address: "",
    phone: "",
    franchiseId: franchiseId,
    roleName: "CUSTOMER",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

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
      setError("Please fill in all required fields (Email, Name, Phone)");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      console.log("[CreateCustomerModal] Submitting form with data:", formData);
      const response = await createAccount(formData);
      
      console.log("[CreateCustomerModal] Response:", response);
      
      if (response.success) {
        setSuccess(true);
        setTimeout(() => {
          if (onSuccess && response.data) {
            onSuccess(response.data);
          }
          onClose();
          setFormData({
            email: "",
            name: "",
            address: "",
            phone: "",
            franchiseId: franchiseId,
            roleName: "CUSTOMER",
          });
          setSuccess(false);
        }, 1500);
      } else {
        setError(response.message || "Failed to create customer");
      }
    } catch (err: any) {
      console.error("[CreateCustomerModal] Error:", err);
      const errorMsg = err?.response?.data?.message ||
        err?.message ||
        "Error creating customer account";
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
      className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={handleOverlayClick}
    >
      <div 
        className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Create New Customer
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
              <p className="text-sm text-green-800">Customer created successfully!</p>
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
              placeholder="customer@example.com"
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
              value={formData.roleName}
              onChange={handleInputChange}
              disabled={loading || success}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-gray-50"
            >
              <option value="CUSTOMER">Customer</option>
              <option value="STAFF">Staff</option>
              <option value="MANAGER">Manager</option>
            </select>
          </div>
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
            {loading ? "Creating..." : success ? "Created!" : "Create Customer"}
          </Button>
        </div>
      </div>
    </div>
  );
}
