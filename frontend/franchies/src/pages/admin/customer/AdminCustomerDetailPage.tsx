import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  Lock,
  Trash2,
  Edit2,
  Eye,
  X,
} from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Separator } from "../../../components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import {
  getCustomerById,
  updateCustomerInfo,
  viewCustomerActivity,
  getCustomerAuditLogs,
} from "../../../features/customer/api/customerApi";
import type { Customer, Activity, AuditLog } from "../../../types/customer.types";

export default function AdminCustomerDetailPage() {
  const { customerId } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [customer, setCustomer] = useState<Customer | null>(
    location.state?.customer || null
  );
  const [loading, setLoading] = useState(!customer);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "activity" | "audit">(
    "profile"
  );
  const [activities, setActivities] = useState<Activity[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Form state for editing
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    status: "ACTIVE",
  });

  // Load customer data if not in location state
  useEffect(() => {
    if (!customer && customerId) {
      const loadCustomer = async () => {
        try {
          setLoading(true);
          const res = await getCustomerById(customerId);
          const customerData = res.data || res;
          setCustomer(customerData);
          setFormData({
            name: customerData.name || "",
            email: customerData.email || "",
            phone: customerData.phone || "",
            address: customerData.address || "",
            status: customerData.status || "ACTIVE",
          });
        } catch (error) {
          console.error("Error loading customer:", error);
        } finally {
          setLoading(false);
        }
      };
      loadCustomer();
    } else if (customer) {
      setFormData({
        name: customer.name || "",
        email: customer.email || "",
        phone: customer.phone || "",
        address: customer.address || "",
        status: customer.status || "ACTIVE",
      });
    }
  }, [customerId, customer]);

  // Load activity logs
  useEffect(() => {
    if (customer?.id) {
      const loadActivity = async () => {
        try {
          const res = await viewCustomerActivity(customer.id);
          setActivities((res.data as any).activities || []);
        } catch (error) {
          console.error("Error loading activity:", error);
        }
      };
      loadActivity();
    }
  }, [customer?.id]);

  // Load audit logs
  useEffect(() => {
    if (customer?.id) {
      const loadLogs = async () => {
        try {
          const res = await getCustomerAuditLogs(customer.id);
          setAuditLogs((res.data as any).logs || []);
        } catch (error) {
          console.error("Error loading audit logs:", error);
        }
      };
      loadLogs();
    }
  }, [customer?.id]);

  // Handle form input change
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Save changes
  const handleSave = async () => {
    if (!customerId) return;
    try {
      setSaving(true);
      await updateCustomerInfo(customerId, formData);
      setCustomer((prev) =>
        prev
          ? {
              ...prev,
              ...formData,
            }
          : null
      );
      setEditMode(false);
    } catch (error) {
      console.error("Error saving customer:", error);
    } finally {
      setSaving(false);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    if (customer) {
      setFormData({
        name: customer.name || "",
        email: customer.email || "",
        phone: customer.phone || "",
        address: customer.address || "",
        status: customer.status || "ACTIVE",
      });
    }
    setEditMode(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-gray-500">Loading data...</p>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Customer not found</p>
          <Button onClick={() => navigate("/admin/customers")}>
            Back to List
          </Button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      ACTIVE: "bg-green-100 text-green-800",
      INACTIVE: "bg-gray-100 text-gray-800",
      SUSPENDED: "bg-yellow-100 text-yellow-800",
      DELETED: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate("/admin/customers")}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <div className="flex gap-2">
          {!editMode && (
            <Button
              onClick={() => setEditMode(true)}
              className="bg-amber-600 hover:bg-amber-700"
            >
              <Edit2 className="w-4 h-4 mr-2" />
              Edit
            </Button>
          )}
          {editMode && (
            <>
              <Button
                variant="outline"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving}
                className="bg-green-600 hover:bg-green-700"
              >
                <Save className="w-4 h-4 mr-2" />
                {saving ? "Saving..." : "Save"}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Customer Header Card */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-start gap-4 mb-6">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-white">
                {customer.name?.charAt(0).toUpperCase() || "?"}
              </span>
            </div>
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {customer.name}
                </h1>
                <p className="text-sm text-gray-600 mt-1">{customer.email}</p>
              </div>
              <div className="flex gap-2">
                <span
                  className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                    customer.status
                  )}`}
                >
                  {customer.status}
                </span>
                <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                  {customer.membershipTier || "Standard"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <Separator className="mb-6" />
        <div className="grid grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">Phone</p>
            <p className="font-semibold text-gray-900">
              {customer.phone || "Not provided"}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Loyalty Points</p>
            <p className="font-semibold text-gray-900">
              {customer.loyaltyPoints?.toLocaleString() || 0}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Total Orders</p>
            <p className="font-semibold text-gray-900">
              {customer.totalOrders || 0}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Total Spent</p>
            <p className="font-semibold text-gray-900">
              ${(customer.totalSpent || 0).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="flex border-b border-gray-200">
          {(
            [
              { id: "profile", label: "Profile" },
              { id: "activity", label: "Activity" },
              { id: "audit", label: "Audit Log" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-4 px-4 text-center font-medium transition-colors ${
                activeTab === tab.id
                  ? "border-b-2 border-amber-600 text-amber-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === "profile" && (
            <div className="space-y-6">
              {/* Form Fields */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Customer Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* ID - Read Only */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Customer ID
                    </label>
                    <Input
                      type="text"
                      value={customer.id}
                      disabled
                      className="bg-gray-50"
                    />
                  </div>

                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name
                    </label>
                    <Input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      disabled={!editMode}
                      className={!editMode ? "bg-gray-50" : ""}
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <Input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      disabled={!editMode}
                      className={!editMode ? "bg-gray-50" : ""}
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone
                    </label>
                    <Input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      disabled={!editMode}
                      className={!editMode ? "bg-gray-50" : ""}
                    />
                  </div>

                  {/* Address */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Address
                    </label>
                    <Input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      disabled={!editMode}
                      className={!editMode ? "bg-gray-50" : ""}
                    />
                  </div>

                  {/* Status */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      disabled={!editMode}
                      className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                        !editMode ? "bg-gray-50" : ""
                      }`}
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="LOCKED">LOCKED</option>
                      <option value="DELETED">DELETED</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <Separator className="my-6" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Joined Date
                  </label>
                  <p className="text-gray-900">
                    {customer.memberSince
                      ? new Date(customer.memberSince).toLocaleDateString(
                          "en-US"
                        )
                      : "-"}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Order
                  </label>
                  <p className="text-gray-900">
                    {customer.lastOrderDate
                      ? new Date(customer.lastOrderDate).toLocaleDateString(
                          "en-US"
                        )
                      : "-"}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "activity" && (
            <div className="space-y-4">
              {activities && activities.length > 0 ? (
                activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {activity.action}
                        </p>
                        <p className="text-sm text-gray-600">
                          {activity.description}
                        </p>
                      </div>
                      <span className="text-xs text-gray-500 whitespace-nowrap">
                        {activity.timestamp}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-8">
                  No activity yet
                </p>
              )}
            </div>
          )}

          {activeTab === "audit" && (
            <div>
              {auditLogs && auditLogs.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Action</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {auditLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="font-medium">
                          {log.action}
                        </TableCell>
                        <TableCell>{log.user}</TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {log.date}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-gray-500 text-center py-8">
                  No audit logs
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Danger Zone - Only in Edit Mode */}
      {editMode && (
        <>
          <Separator className="my-6" />
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h3 className="font-semibold text-red-900 mb-4">Danger Zone</h3>
            <div className="space-y-3">
              <Button
                variant="outline"
                className="text-red-600 border-red-600 hover:bg-red-50 w-full justify-start"
              >
                <Lock className="w-4 h-4 mr-2" />
                Lock Account
              </Button>
              <Button
                variant="outline"
                className="text-red-600 border-red-600 hover:bg-red-50 w-full justify-start"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Customer
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
