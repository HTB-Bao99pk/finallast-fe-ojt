import { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building,
  Shield,
  Save,
  Edit,
  Camera,
  Award,
  TrendingUp,
  Star,
} from 'lucide-react';

export function ManagerProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: 'Michael Chen',
    email: 'michael.chen@capitalcoffee.com',
    phone: '+1 (555) 301-4488',
    role: 'Store Manager',
    department: 'Store Operations',
    location: 'Los Angeles, CA',
    storeId: 'FR-008',
    storeName: 'Riverside Brew #08',
    hireDate: '2021-07-15',
    permissions: [
      'Staff Scheduling',
      'Inventory Management',
      'Sales Reporting',
      'Daily Operations',
    ],
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    setIsEditing(false);
  };

  const achievements = [
    { title: 'Store of the Month', date: 'February 2026', icon: Award, color: 'text-amber-500' },
    { title: 'Top Revenue Q4 2025',  date: 'December 2025', icon: TrendingUp, color: 'text-green-500' },
    { title: '5-Star Customer Rating', date: 'Ongoing', icon: Star, color: 'text-blue-500' },
  ];

  const activityLog = [
    { action: 'Submitted daily sales report', time: '5 min ago', type: 'report' },
    { action: 'Updated staff schedule for next week', time: '1 hour ago', type: 'schedule' },
    { action: 'Approved restock request — Whole Milk', time: '2 hours ago', type: 'inventory' },
    { action: 'Resolved incident: Machine #2 alert', time: '3 hours ago', type: 'ops' },
    { action: 'Onboarded new staff — David Kim', time: 'Yesterday', type: 'staff' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-1">Manage your account information</p>
        </div>
        <button
          onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
          className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors"
        >
          {isEditing ? (
            <>
              <Save className="w-4 h-4" />
              Save Changes
            </>
          ) : (
            <>
              <Edit className="w-4 h-4" />
              Edit Profile
            </>
          )}
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="w-32 h-32 bg-amber-600 rounded-full flex items-center justify-center">
                <span className="text-4xl font-bold text-white">MC</span>
              </div>
              {isEditing && (
                <button className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-lg border border-gray-200 hover:bg-gray-50">
                  <Camera className="w-4 h-4 text-gray-600" />
                </button>
              )}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mt-4">{formData.name}</h2>
            <p className="text-gray-600">{formData.role}</p>
            <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
              <Building className="w-4 h-4" />
              {formData.storeName}
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 truncate">{formData.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">{formData.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <MapPin className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">{formData.location}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Shield className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">{formData.storeId}</span>
            </div>
          </div>

          {/* Permissions */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Permissions</h4>
            <div className="space-y-2">
              {formData.permissions.map((perm) => (
                <div key={perm} className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" />
                  <span className="text-gray-700">{perm}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Edit Form + Right Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Edit Form */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: 'Full Name', field: 'name', icon: User },
                { label: 'Email', field: 'email', icon: Mail },
                { label: 'Phone', field: 'phone', icon: Phone },
                { label: 'Location', field: 'location', icon: MapPin },
                { label: 'Role', field: 'role', icon: Shield },
                { label: 'Department', field: 'department', icon: Building },
              ].map(({ label, field, icon: Icon }) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <div className="relative">
                    <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={(formData as unknown as Record<string, string>)[field]}
                      onChange={(e) => handleChange(field, e.target.value)}
                      disabled={!isEditing}
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-gray-50 disabled:text-gray-600 transition-colors"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Store Info (read-only) */}
            <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="store-field" className="block text-sm font-medium text-gray-700 mb-1">Store</label>
                <input
                  id="store-field"
                  type="text"
                  value={formData.storeName}
                  disabled
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm bg-gray-50 text-gray-600"
                />
              </div>
              <div>
                <label htmlFor="hire-date-field" className="block text-sm font-medium text-gray-700 mb-1">Hire Date</label>
                <input
                  id="hire-date-field"
                  type="text"
                  value={formData.hireDate}
                  disabled
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm bg-gray-50 text-gray-600"
                />
              </div>
            </div>
          </div>

          {/* Achievements */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Achievements</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {achievements.map((ach) => {
                const Icon = ach.icon;
                return (
                  <div key={ach.title} className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                    <Icon className={`w-6 h-6 flex-shrink-0 ${ach.color}`} />
                    <div>
                      <p className="font-medium text-sm text-gray-900">{ach.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{ach.date}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Activity Log */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {activityLog.map((log) => (
                <div key={log.action} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-900">{log.action}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{log.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
