import { useState, useEffect } from 'react';
import { useLocation } from 'react-router';
import { User, Mail, Phone, MapPin, Building, Shield, Save, Edit, Camera, Award, TrendingUp, Star, Eye, EyeOff, UserRound, Loader } from 'lucide-react';
import { fetchUserProfile, updateUserProfile } from '../features/auth/api/mockAuthApi';
function useRole() {
    const { pathname } = useLocation();
    if (pathname.startsWith('/admin'))
        return 'admin';
    if (pathname.startsWith('/manager'))
        return 'manager';
    return 'customer';
}
function AdminProfile() {
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        role: '',
        department: '',
        location: '',
        franchiseId: '',
        permissions: [],
    });

    useEffect(() => {
        const loadUserProfile = async () => {
            try {
                setLoading(true);
                const response = await fetchUserProfile('admin');
                if (response.success) {
                    setFormData(response.data);
                } else {
                    setError('Failed to load profile');
                }
            } catch (err) {
                setError(err.message || 'Error loading profile');
                console.error('Profile load error:', err);
            } finally {
                setLoading(false);
            }
        };

        loadUserProfile();
    }, []);

    const handleSave = async () => {
        try {
            setLoading(true);
            const response = await updateUserProfile('admin', formData);
            if (response.success) {
                setIsEditing(false);
            } else {
                setError('Failed to save profile');
            }
        } catch (err) {
            setError(err.message || 'Error saving profile');
        } finally {
            setLoading(false);
        }
    };
    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Profile</h1>
          <p className="text-gray-600 mt-1">Manage your account information and preferences</p>
        </div>
        <button onClick={() => (isEditing ? handleSave() : setIsEditing(true))} disabled={loading} className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          {loading ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              {isEditing ? 'Saving...' : 'Loading...'}
            </>
          ) : isEditing ? (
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

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading && !formData.name ? (
        <div className="flex items-center justify-center h-64">
          <Loader className="w-8 h-8 animate-spin text-amber-600" />
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="w-32 h-32 bg-amber-600 rounded-full flex items-center justify-center">
                  <span className="text-4xl font-bold text-white">JA</span>
              </div>
              {isEditing && (<button className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-lg border border-gray-200 hover:bg-gray-50">
                  <Camera className="w-4 h-4 text-gray-600"/>
                </button>)}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mt-4">{formData.name}</h2>
            <p className="text-gray-600">{formData.role}</p>
            <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
              <Building className="w-4 h-4"/>
              {formData.department}
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-gray-400"/>
              <span className="text-gray-600">{formData.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-gray-400"/>
              <span className="text-gray-600">{formData.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <MapPin className="w-4 h-4 text-gray-400"/>
              <span className="text-gray-600">{formData.location}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {[
            { label: 'Full Name', key: 'name' },
            { label: 'Email Address', key: 'email', type: 'email' },
            { label: 'Phone Number', key: 'phone', type: 'tel' },
            { label: 'Location', key: 'location' },
            { label: 'Department', key: 'department' },
        ].map(({ label, key, type = 'text' }) => (<div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
                  <input type={type} value={formData[key]} onChange={(e) => setFormData({ ...formData, [key]: e.target.value })} disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-gray-50 disabled:text-gray-500"/>
                </div>))}
              <div>
                <label htmlFor="admin-role" className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                <select id="admin-role" value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-gray-50 disabled:text-gray-500">
                  <option>Admin</option>
                  <option>Franchise Owner</option>
                  <option>Supplier</option>
                  <option>Manager</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-amber-600"/>
              <h3 className="text-lg font-semibold text-gray-900">Role Permissions</h3>
            </div>
            <div className="grid md:grid-cols-2 gap-3">
              {formData.permissions.map((permission) => (<div key={permission} className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full"/>
                  <span className="text-sm text-gray-700">{permission}</span>
                </div>))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Summary</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-600 mb-1">Last Login</p>
                <p className="text-lg font-semibold text-gray-900">Today, 9:24 AM</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-green-600 mb-1">Orders Processed</p>
                <p className="text-lg font-semibold text-gray-900">127 this month</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <p className="text-sm text-purple-600 mb-1">Account Since</p>
                <p className="text-lg font-semibold text-gray-900">Jan 2024</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}
    </div>);
}
function ManagerProfile() {
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        role: '',
        department: '',
        location: '',
        storeId: '',
        storeName: '',
        hireDate: '',
        permissions: [],
    });

    useEffect(() => {
        const loadUserProfile = async () => {
            try {
                setLoading(true);
                const response = await fetchUserProfile('manager');
                if (response.success) {
                    setFormData(response.data);
                } else {
                    setError('Failed to load profile');
                }
            } catch (err) {
                setError(err.message || 'Error loading profile');
                console.error('Profile load error:', err);
            } finally {
                setLoading(false);
            }
        };

        loadUserProfile();
    }, []);

    const handleChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

    const handleSave = async () => {
        try {
            setLoading(true);
            const response = await updateUserProfile('manager', formData);
            if (response.success) {
                setIsEditing(false);
            } else {
                setError('Failed to save profile');
            }
        } catch (err) {
            setError(err.message || 'Error saving profile');
        } finally {
            setLoading(false);
        }
    };
    const achievements = [
        { title: 'Store of the Month', date: 'February 2026', icon: Award, color: 'text-amber-500' },
        { title: 'Top Revenue Q4 2025', date: 'December 2025', icon: TrendingUp, color: 'text-green-500' },
        { title: '5-Star Customer Rating', date: 'Ongoing', icon: Star, color: 'text-blue-500' },
    ];
    const activityLog = [
        { action: 'Submitted daily sales report', time: '5 min ago' },
        { action: 'Updated staff schedule for next week', time: '1 hour ago' },
        { action: 'Approved restock request — Whole Milk', time: '2 hours ago' },
        { action: 'Resolved incident: Machine #2 alert', time: '3 hours ago' },
        { action: 'Onboarded new staff — David Kim', time: 'Yesterday' },
    ];
    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-1">Manage your account information</p>
        </div>
        <button onClick={() => (isEditing ? handleSave() : setIsEditing(true))} disabled={loading} className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          {loading ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              {isEditing ? 'Saving...' : 'Loading...'}
            </>
          ) : isEditing ? (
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

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading && !formData.name ? (
        <div className="flex items-center justify-center h-64">
          <Loader className="w-8 h-8 animate-spin text-amber-600" />
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="w-32 h-32 bg-amber-600 rounded-full flex items-center justify-center">
                  <span className="text-4xl font-bold text-white">MC</span>
              </div>
              {isEditing && (<button className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-lg border border-gray-200 hover:bg-gray-50">
                  <Camera className="w-4 h-4 text-gray-600"/>
                </button>)}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mt-4">{formData.name}</h2>
            <p className="text-gray-600">{formData.role}</p>
            <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
              <Building className="w-4 h-4"/>
              {formData.storeName}
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-gray-400"/>
              <span className="text-gray-600 truncate">{formData.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-gray-400"/>
              <span className="text-gray-600">{formData.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <MapPin className="w-4 h-4 text-gray-400"/>
              <span className="text-gray-600">{formData.location}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Shield className="w-4 h-4 text-gray-400"/>
              <span className="text-gray-600">{formData.storeId}</span>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Permissions</h4>
            <div className="space-y-2">
              {formData.permissions.map((perm) => (<div key={perm} className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0"/>
                  <span className="text-gray-700">{perm}</span>
                </div>))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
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
        ].map(({ label, field, icon: Icon }) => (<div key={field}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <div className="relative">
                    <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"/>
                    <input type="text" value={formData[field]} onChange={(e) => handleChange(field, e.target.value)} disabled={!isEditing} className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-gray-50 disabled:text-gray-600 transition-colors"/>
                  </div>
                </div>))}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="mgr-store" className="block text-sm font-medium text-gray-700 mb-1">Store</label>
                <input id="mgr-store" type="text" value={formData.storeName} disabled className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm bg-gray-50 text-gray-600"/>
              </div>
              <div>
                <label htmlFor="mgr-hire" className="block text-sm font-medium text-gray-700 mb-1">Hire Date</label>
                <input id="mgr-hire" type="text" value={formData.hireDate} disabled className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm bg-gray-50 text-gray-600"/>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Achievements</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {achievements.map((ach) => {
            const Icon = ach.icon;
            return (<div key={ach.title} className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                    <Icon className={`w-6 h-6 flex-shrink-0 ${ach.color}`}/>
                    <div>
                      <p className="font-medium text-sm text-gray-900">{ach.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{ach.date}</p>
                    </div>
                  </div>);
        })}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {activityLog.map((log) => (<div key={log.action} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 flex-shrink-0"/>
                  <div>
                    <p className="text-sm text-gray-900">{log.action}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{log.time}</p>
                  </div>
                </div>))}
            </div>
          </div>
        </div>
      </div>
      )}
    </div>);
}
function CustomerProfile() {
    const [user, setUser] = useState({
        name: '',
        email: '',
        phone: '',
        dob: '',
        address: '',
        tier: '',
        memberSince: '',
        totalOrders: 0,
        totalSpend: '',
    });
    const [editing, setEditing] = useState(false);
    const [showPw, setShowPw] = useState(false);
    const [saved, setSaved] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadUserProfile = async () => {
            try {
                setLoading(true);
                const response = await fetchUserProfile('customer');
                if (response.success) {
                    const data = response.data;
                    setUser({
                        name: data.name || '',
                        email: data.email || '',
                        phone: data.phone || '',
                        dob: data.dob || '',
                        address: data.address || '',
                        tier: data.tier || '',
                        memberSince: data.memberSince || '',
                        totalOrders: data.totalOrders || 0,
                        totalSpend: data.totalSpend || '',
                    });
                } else {
                    setError('Failed to load profile');
                }
            } catch (err) {
                setError(err.message || 'Error loading profile');
                console.error('Profile load error:', err);
            } finally {
                setLoading(false);
            }
        };

        loadUserProfile();
    }, []);

    const handleSave = async () => {
        try {
            setLoading(true);
            const response = await updateUserProfile('customer', user);
            if (response.success) {
                setEditing(false);
                setSaved(true);
                setTimeout(() => setSaved(false), 2500);
            } else {
                setError('Failed to save profile');
            }
        } catch (err) {
            setError(err.message || 'Error saving profile');
        } finally {
            setLoading(false);
        }
    };
    const fields = [
        { label: 'Họ và tên', key: 'name', icon: <UserRound className="w-4 h-4"/> },
        { label: 'Email', key: 'email', type: 'email', icon: <Mail className="w-4 h-4"/> },
        { label: 'Số điện thoại', key: 'phone', type: 'tel', icon: <Phone className="w-4 h-4"/> },
        { label: 'Ngày sinh', key: 'dob', type: 'date', icon: <Star className="w-4 h-4"/> },
    ];
    return (<div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Tài khoản của tôi</h1>
        <p className="text-gray-600 mt-1">Quản lý thông tin cá nhân và bảo mật.</p>
      </div>

      {saved && (<div className="mb-4 px-4 py-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm font-medium">
          Đã lưu thay đổi thành công!
        </div>)}

      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      {loading && !user.name ? (
        <div className="flex items-center justify-center h-64">
          <Loader className="w-8 h-8 animate-spin text-amber-600" />
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-1 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col items-center text-center">
            <div className="relative mb-4">
              <div className="w-24 h-24 rounded-full bg-amber-600 flex items-center justify-center text-white text-3xl font-bold">
                JD
              </div>
              <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-sm">
                <Camera className="w-4 h-4 text-gray-500"/>
              </button>
            </div>
            <p className="text-lg font-bold text-gray-900">{user.name}</p>
            <p className="text-sm text-amber-600 font-medium">{user.tier} Member</p>
            <p className="text-xs text-gray-400 mt-1">Thành viên từ {user.memberSince}</p>
            <div className="mt-4 w-full grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-xl p-3 text-center">
                <p className="text-xl font-bold text-gray-900">{user.totalOrders}</p>
                <p className="text-xs text-gray-500">Đơn hàng</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3 text-center">
                <p className="text-base font-bold text-gray-900">{user.totalSpend}</p>
                <p className="text-xs text-gray-500">Tổng chi tiêu</p>
              </div>
            </div>
          </div>
        </div>

        <div className="xl:col-span-2 space-y-5">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-gray-900">Thông tin cá nhân</h2>
              <button onClick={() => (editing ? handleSave() : setEditing(true))} disabled={loading} className="flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    {editing ? 'Lưu...' : 'Loading...'}
                  </>
                ) : editing ? (
                  <>
                    <Save className="w-4 h-4" />
                    Lưu
                  </>
                ) : (
                  <>
                    <Edit className="w-4 h-4" />
                    Chỉnh sửa
                  </>
                )}
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {fields.map(({ label, key, type = 'text', icon }) => (<div key={key}>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">{label}</label>
                  <div className="relative">
                    {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</span>}
                    <input type={type} value={String(user[key])} disabled={!editing} onChange={(e) => setUser({ ...user, [key]: e.target.value })} className={`w-full ${icon ? 'pl-9' : 'pl-3'} pr-3 py-2.5 rounded-lg border text-sm transition-colors ${editing ? 'border-amber-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500' : 'border-gray-100 bg-gray-50 text-gray-700 cursor-default'}`}/>
                  </div>
                </div>))}
              <div className="sm:col-span-2">
                <label htmlFor="cust-address" className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">Địa chỉ</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"/>
                  <input id="cust-address" type="text" value={user.address} disabled={!editing} onChange={(e) => setUser({ ...user, address: e.target.value })} className={`w-full pl-9 pr-3 py-2.5 rounded-lg border text-sm transition-colors ${editing ? 'border-amber-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500' : 'border-gray-100 bg-gray-50 text-gray-700 cursor-default'}`}/>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Đổi mật khẩu</h2>
            <div className="space-y-3 max-w-sm">
              {['Mật khẩu hiện tại', 'Mật khẩu mới', 'Xác nhận mật khẩu mới'].map((label) => (<div key={label}>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">{label}</label>
                  <div className="relative">
                    <input type={showPw ? 'text' : 'password'} placeholder="••••••••" className="w-full pr-10 pl-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"/>
                    <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPw ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                    </button>
                  </div>
                </div>))}
              <button className="mt-1 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-5 py-2.5 transition-colors">
                Cập nhật mật khẩu
              </button>
            </div>
          </div>
        </div>
      </div>
      )}
    </div>);
}
export function Profile() {
    const role = useRole();
    if (role === 'admin')
        return <AdminProfile />;
    if (role === 'manager')
        return <ManagerProfile />;
    return <CustomerProfile />;
}
