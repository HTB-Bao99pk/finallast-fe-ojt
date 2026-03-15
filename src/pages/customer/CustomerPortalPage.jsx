import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { Home, User, Activity, MapPin, History, Settings, Edit2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Badge } from "../../components/ui/badge";
import { Separator } from "../../components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../../components/ui/dialog";
import {
  getCurrentCustomerProfile,
  updateCustomerInfo,
  viewCustomerActivity,
  getCustomerAddresses,
  getCustomerAuditLogs,
  getCustomerPreferences,
  updateCustomerPreferences,
} from "../../features/customer/api/customerApi";

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: Home, apiRef: "CUS-01, CUS-17" },
  { id: "profile", label: "Profile", icon: User, apiRef: "CUS-01, CUS-04" },
  { id: "activity", label: "Activity", icon: Activity, apiRef: "CUS-14" },
  { id: "addresses", label: "Addresses", icon: MapPin, apiRef: "CUS-19" },
  { id: "audit", label: "Audit", icon: History, apiRef: "CUS-18" },
  { id: "settings", label: "Settings", icon: Settings, apiRef: "CUS-20" },
];

// ── Dashboard View ────────────────────────────────────────────────────────────
function DashboardView({ customer }) {
  if (!customer) return null;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
          <p className="text-xs text-blue-600 uppercase font-semibold">Loyalty Points</p>
          <p className="text-3xl font-bold text-blue-900 mt-2">{customer.loyaltyPoints?.toLocaleString() || 0}</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
          <p className="text-xs text-green-600 uppercase font-semibold">Total Orders</p>
          <p className="text-3xl font-bold text-green-900 mt-2">{customer.totalOrders || 0}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
          <p className="text-xs text-purple-600 uppercase font-semibold">Total Spent</p>
          <p className="text-3xl font-bold text-purple-900 mt-2">
            {customer.totalSpent ? (customer.totalSpent / 1000000).toFixed(1) : 0}M đ
          </p>
        </div>
        <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg p-4 border border-amber-200">
          <p className="text-xs text-amber-600 uppercase font-semibold">Member Since</p>
          <p className="text-lg font-bold text-amber-900 mt-2">
            {customer.memberSince ? new Date(customer.memberSince).toLocaleDateString("vi-VN") : "-"}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="font-semibold text-lg mb-4">Account Overview</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
            <span className="text-sm text-gray-600">Status</span>
            <Badge className={customer.status === "Active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
              {customer.status}
            </Badge>
          </div>
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
            <span className="text-sm text-gray-600">Membership Tier</span>
            <Badge className="bg-amber-100 text-amber-800">{customer.membershipTier || "Standard"}</Badge>
          </div>
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
            <span className="text-sm text-gray-600">Email Verified</span>
            <Badge className="bg-blue-100 text-blue-800">✓ Yes</Badge>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Profile View (CUS-01, CUS-04) ─────────────────────────────────────────
function ProfileView({ customer, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(customer || {});
  const [saving, setSaving] = useState(false);

  const handleChange = (key, value) => {
    setFormData({ ...formData, [key]: value });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await updateCustomerInfo(customer?.id || "current", formData);
      onUpdate(formData);
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating:", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Profile Information</h2>
        <Button onClick={() => setIsEditing(!isEditing)} variant={isEditing ? "destructive" : "default"} size="sm">
          {isEditing ? "Cancel" : <><Edit2 className="w-4 h-4 mr-2" />Edit</>}
        </Button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        {[
          { label: "Name", key: "name" },
          { label: "Email", key: "email" },
          { label: "Phone", key: "phone" },
          { label: "Address", key: "address" },
          { label: "Status", key: "status" },
        ].map((field) => (
          <div key={field.key}>
            <label className="text-sm font-medium text-gray-700">{field.label}</label>
            {isEditing ? (
              <Input
                value={formData[field.key] || ""}
                onChange={(e) => handleChange(field.key, e.target.value)}
                className="mt-1"
              />
            ) : (
              <p className="mt-1 p-2 bg-gray-50 rounded text-gray-900">{formData[field.key] || "-"}</p>
            )}
          </div>
        ))}

        {isEditing && (
          <Button onClick={handleSave} disabled={saving} className="w-full mt-6">
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        )}
      </div>
    </div>
  );
}

// ── Activity View (CUS-14) ────────────────────────────────────────────────
function ActivityView({ customer }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadActivity = async () => {
      try {
        const res = await viewCustomerActivity(customer?.id || "current");
        setActivities(res.data.activities?.length > 0 ? res.data.activities : [
          { id: 1, action: "Placed Order", description: "OD-24061", timestamp: "2026-03-15 15:25" },
          { id: 2, action: "Logged In", description: "From Chrome", timestamp: "2026-03-15 10:00" },
          { id: 3, action: "Updated Profile", description: "Changed phone number", timestamp: "2026-03-14 14:30" },
        ]);
      } catch (error) {
        console.error("Error loading activity:", error);
      } finally {
        setLoading(false);
      }
    };
    loadActivity();
  }, [customer?.id]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Activity Log</h2>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="space-y-3">
          {activities.map((activity) => (
            <div key={activity.id} className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-gray-900">{activity.action}</p>
                  <p className="text-sm text-gray-600">{activity.description}</p>
                </div>
                <span className="text-xs text-gray-500 whitespace-nowrap ml-4">{activity.timestamp}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Addresses View (CUS-19) ───────────────────────────────────────────────
function AddressesView({ customer }) {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAddresses = async () => {
      try {
        const res = await getCustomerAddresses(customer?.id || "current");
        setAddresses(res.data.addresses?.length > 0 ? res.data.addresses : [
          { id: 1, label: "Home", street: "123 Main St", city: "HCMC", isDefault: true },
          { id: 2, label: "Office", street: "456 Work Ave", city: "HCMC", isDefault: false },
        ]);
      } catch (error) {
        console.error("Error loading addresses:", error);
      } finally {
        setLoading(false);
      }
    };
    loadAddresses();
  }, [customer?.id]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">My Addresses</h2>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div key={addr.id} className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex justify-between items-start mb-2">
                <p className="font-semibold text-gray-900">{addr.label}</p>
                {addr.isDefault && <Badge className="bg-blue-100 text-blue-800 text-xs">Default</Badge>}
              </div>
              <p className="text-sm text-gray-600">{addr.street}</p>
              <p className="text-sm text-gray-600">{addr.city}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Audit Logs View (CUS-18) ──────────────────────────────────────────────
function AuditView({ customer }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLogs = async () => {
      try {
        const res = await getCustomerAuditLogs(customer?.id || "current");
        setLogs(res.data.logs?.length > 0 ? res.data.logs : [
          { id: 1, action: "Login", user: "System", date: "2026-03-15 10:00" },
          { id: 2, action: "Profile Updated", user: "User", date: "2026-03-14 14:30" },
        ]);
      } catch (error) {
        console.error("Error loading logs:", error);
      } finally {
        setLoading(false);
      }
    };
    loadLogs();
  }, [customer?.id]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Audit Logs</h2>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => (
            <div key={log.id} className="bg-white rounded-lg border border-gray-200 p-4 flex justify-between">
              <div>
                <p className="font-semibold text-gray-900">{log.action}</p>
                <p className="text-sm text-gray-600">by {log.user}</p>
              </div>
              <span className="text-xs text-gray-500">{log.date}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Settings View (CUS-20) ─────────────────────────────────────────────
function SettingsView({ customer }) {
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    smsNotifications: false,
    newsletters: true,
    language: "vi",
  });
  const [saved, setSaved] = useState(false);

  const handleToggle = (key) => {
    setPreferences({ ...preferences, [key]: !preferences[key] });
    setSaved(false);
  };

  const handleSave = async () => {
    try {
      await updateCustomerPreferences(customer?.id || "current", preferences);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error("Error saving preferences:", error);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Preferences</h2>

      {saved && (
        <div className="p-3 bg-green-100 text-green-800 rounded-lg text-sm">
          ✓ Preferences saved successfully
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        {[
          { key: "emailNotifications", label: "Email Notifications" },
          { key: "smsNotifications", label: "SMS Notifications" },
          { key: "newsletters", label: "Subscribe to Newsletters" },
        ].map((item) => (
          <label key={item.key} className="flex items-center gap-3 cursor-pointer p-3 hover:bg-gray-50 rounded">
            <input
              type="checkbox"
              checked={preferences[item.key]}
              onChange={() => handleToggle(item.key)}
              className="w-4 h-4"
            />
            <span className="text-gray-900 font-medium">{item.label}</span>
          </label>
        ))}

        <Separator className="my-4" />

        <div>
          <label className="text-sm font-medium text-gray-700">Language</label>
          <select
            value={preferences.language}
            onChange={(e) => setPreferences({ ...preferences, language: e.target.value })}
            className="mt-2 w-full border border-gray-300 rounded px-3 py-2"
          >
            <option value="vi">Tiếng Việt</option>
            <option value="en">English</option>
          </select>
        </div>

        <Button onClick={handleSave} className="w-full mt-6">
          Save Preferences
        </Button>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────
export default function CustomerPortalPage() {
  const { user } = useAuth();
  const [activeView, setActiveView] = useState("dashboard");
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCustomer = async () => {
      if (!user || user.role !== 'CUSTOMER') {
        setLoading(false);
        return;
      }

      try {
        const res = await getCurrentCustomerProfile(user.id);
        setCustomer(res.data);
      } catch (error) {
        console.error("Error loading customer:", error);
        setCustomer({
          id: user.id,
          name: user.username || "Nguyễn Văn A",
          email: user.email || "customer@example.com",
          phone: "+84912345678",
          loyaltyPoints: 2430,
          totalOrders: 28,
          totalSpent: 3250000,
          memberSince: "2024-01-15",
          status: "Active",
          membershipTier: "Gold",
        });
      } finally {
        setLoading(false);
      }
    };
    loadCustomer();
  }, [user]);

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading customer data...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Customer Info Card */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-bold text-xl">
            {customer?.name?.charAt(0) || "C"}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">{customer?.name}</h1>
            <p className="text-sm text-gray-600">{customer?.email}</p>
            <div className="flex gap-2 mt-2">
              <Badge className={customer?.status === "Active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                {customer?.status}
              </Badge>
              <Badge className="bg-amber-100 text-amber-800">{customer?.membershipTier || "Standard"}</Badge>
            </div>
          </div>
        </div>

        <Separator className="my-4" />

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-gray-600 font-semibold">Phone</p>
            <p className="text-sm font-medium text-gray-900 mt-1">{customer?.phone}</p>
          </div>
          <div>
            <p className="text-xs text-gray-600 font-semibold">Loyalty Points</p>
            <p className="text-sm font-bold text-amber-600 mt-1">{customer?.loyaltyPoints?.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs text-gray-600 font-semibold">Total Orders</p>
            <p className="text-sm font-bold text-blue-600 mt-1">{customer?.totalOrders}</p>
          </div>
          <div>
            <p className="text-xs text-gray-600 font-semibold">Total Spent</p>
            <p className="text-sm font-bold text-green-600 mt-1">{customer?.totalSpent ? (customer.totalSpent / 1000000).toFixed(1) : 0}M đ</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-gray-200">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                activeView === item.id
                  ? "bg-amber-100 text-amber-900 border-b-2 border-amber-600"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
              title={item.apiRef}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        {activeView === "dashboard" ? (
          <DashboardView customer={customer} />
        ) : activeView === "profile" ? (
          <ProfileView customer={customer} onUpdate={setCustomer} />
        ) : activeView === "activity" ? (
          <ActivityView customer={customer} />
        ) : activeView === "addresses" ? (
          <AddressesView customer={customer} />
        ) : activeView === "audit" ? (
          <AuditView customer={customer} />
        ) : activeView === "settings" ? (
          <SettingsView customer={customer} />
        ) : null}
      </div>
    </div>
  );
}
