import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Building, Shield, Save, Edit, Camera, Star, Eye, EyeOff, UserRound, } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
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
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        role: '',
        franchiseId: '',
        status: '',
        id: '',
        isFirstLogin: '',
        marketingOptin: '',
    });

    const handleSave = () => setIsEditing(false);
    const handleChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

    const getInitials = (name, email) => {
        const source = String(name || email || '').trim();
        if (!source) return 'U';
        const words = source.split(' ').filter(Boolean);
        if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
        return source.slice(0, 2).toUpperCase();
    };

    useEffect(() => {
        const sourceUser = user?.raw?.user || user || {};
        setFormData({
            name: sourceUser?.name || user?.username || '',
            email: sourceUser?.email || '',
            phone: sourceUser?.phone || '',
            address: sourceUser?.address || '',
            role: String(sourceUser?.role || user?.role || ''),
            franchiseId: sourceUser?.franchiseId || '',
            status: sourceUser?.status || '',
            id: sourceUser?.id || user?.id || '',
            isFirstLogin: typeof sourceUser?.isFirstLogin === 'boolean' ? (sourceUser.isFirstLogin ? 'Yes' : 'No') : '',
            marketingOptin: typeof sourceUser?.marketingOptin === 'boolean' ? (sourceUser.marketingOptin ? 'Yes' : 'No') : '',
        });
    }, [user]);

    const profileRows = [
        { key: 'email', value: formData.email, icon: Mail },
        { key: 'phone', value: formData.phone, icon: Phone },
        { key: 'address', value: formData.address, icon: MapPin },
        { key: 'franchiseId', value: formData.franchiseId, icon: Building },
        { key: 'status', value: formData.status, icon: Shield },
        { key: 'id', value: formData.id, icon: User },
    ].filter((item) => String(item.value || '').trim().length > 0);

    const infoFields = [
        { label: 'Full Name', field: 'name' },
        { label: 'Email Address', field: 'email', type: 'email' },
        { label: 'Phone Number', field: 'phone', type: 'tel' },
        { label: 'Address', field: 'address' },
        { label: 'Franchise ID', field: 'franchiseId' },
        { label: 'Status', field: 'status' },
        { label: 'User ID', field: 'id' },
        { label: 'First Login', field: 'isFirstLogin' },
        { label: 'Marketing Opt-in', field: 'marketingOptin' },
    ].filter(({ field }) => String(formData[field] || '').trim().length > 0);

    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Profile</h1>
          <p className="text-gray-600 mt-1">Manage your account information and preferences</p>
        </div>
        <button onClick={() => (isEditing ? handleSave() : setIsEditing(true))} className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors">
          {isEditing ? <><Save className="w-4 h-4"/>Save Changes</> : <><Edit className="w-4 h-4"/>Edit Profile</>}
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="w-32 h-32 bg-amber-600 rounded-full flex items-center justify-center">
                <span className="text-4xl font-bold text-white">{getInitials(formData.name, formData.email)}</span>
              </div>
              {isEditing && (<button className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-lg border border-gray-200 hover:bg-gray-50">
                  <Camera className="w-4 h-4 text-gray-600"/>
                </button>)}
            </div>
            {formData.name && <h2 className="text-2xl font-bold text-gray-900 mt-4">{formData.name}</h2>}
            {formData.role && <p className="text-gray-600">{formData.role}</p>}
          </div>

          {profileRows.length > 0 && <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
              {profileRows.map((row) => {
            const Icon = row.icon;
            return (<div key={row.key} className="flex items-center gap-3 text-sm">
                    <Icon className="w-4 h-4 text-gray-400"/>
                    <span className="text-gray-600 truncate">{row.value}</span>
                  </div>);
        })}
            </div>}
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {infoFields.map(({ label, field, type = 'text' }) => (<div key={field}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
                  <input type={type} value={formData[field]} onChange={(e) => handleChange(field, e.target.value)} disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-gray-50 disabled:text-gray-500"/>
                </div>))}
              {formData.role && <div>
                  <label htmlFor="admin-role" className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                  <input id="admin-role" type="text" value={formData.role} onChange={(e) => handleChange('role', e.target.value)} disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-gray-50 disabled:text-gray-500"/>
                </div>}
            </div>
            {infoFields.length === 0 && <p className="text-sm text-gray-500">No profile information available from login response.</p>}
          </div>
        </div>
      </div>
    </div>);
}
function ManagerProfile() {
    const [isEditing, setIsEditing] = useState(false);
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        role: '',
        franchiseId: '',
        status: '',
        id: '',
    });

    const handleChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

    const getInitials = (name, email) => {
        const source = String(name || email || '').trim();
        if (!source) return 'U';
        const words = source.split(' ').filter(Boolean);
        if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
        return source.slice(0, 2).toUpperCase();
    };

    useEffect(() => {
        const sourceUser = user?.raw?.user || user || {};
        setFormData({
            name: sourceUser?.name || user?.username || '',
            email: sourceUser?.email || '',
            phone: sourceUser?.phone || '',
            address: sourceUser?.address || '',
            role: String(sourceUser?.role || user?.role || ''),
            franchiseId: sourceUser?.franchiseId || '',
            status: sourceUser?.status || '',
            id: sourceUser?.id || user?.id || '',
        });
    }, [user]);

    const profileRows = [
        { key: 'email', value: formData.email, icon: Mail },
        { key: 'phone', value: formData.phone, icon: Phone },
        { key: 'address', value: formData.address, icon: MapPin },
        { key: 'franchiseId', value: formData.franchiseId, icon: Building },
        { key: 'status', value: formData.status, icon: Shield },
        { key: 'id', value: formData.id, icon: User },
    ].filter((item) => String(item.value || '').trim().length > 0);

    const infoFields = [
        { label: 'Full Name', field: 'name', icon: User },
        { label: 'Email', field: 'email', icon: Mail },
        { label: 'Phone', field: 'phone', icon: Phone },
        { label: 'Address', field: 'address', icon: MapPin },
        { label: 'Role', field: 'role', icon: Shield },
        { label: 'Franchise ID', field: 'franchiseId', icon: Building },
        { label: 'Status', field: 'status', icon: Shield },
        { label: 'User ID', field: 'id', icon: User },
    ].filter(({ field }) => String(formData[field] || '').trim().length > 0);

    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-1">Manage your account information</p>
        </div>
        <button onClick={() => (isEditing ? setIsEditing(false) : setIsEditing(true))} className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors">
          {isEditing ? <><Save className="w-4 h-4"/>Save Changes</> : <><Edit className="w-4 h-4"/>Edit Profile</>}
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="w-32 h-32 bg-amber-600 rounded-full flex items-center justify-center">
                <span className="text-4xl font-bold text-white">{getInitials(formData.name, formData.email)}</span>
              </div>
              {isEditing && (<button className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-lg border border-gray-200 hover:bg-gray-50">
                  <Camera className="w-4 h-4 text-gray-600"/>
                </button>)}
            </div>
            {formData.name && <h2 className="text-2xl font-bold text-gray-900 mt-4">{formData.name}</h2>}
            {formData.role && <p className="text-gray-600">{formData.role}</p>}
          </div>

          {profileRows.length > 0 && <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
              {profileRows.map((row) => {
            const Icon = row.icon;
            return (<div key={row.key} className="flex items-center gap-3 text-sm">
                    <Icon className="w-4 h-4 text-gray-400"/>
                    <span className="text-gray-600 truncate">{row.value}</span>
                  </div>);
        })}
            </div>}
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {infoFields.map(({ label, field, icon: Icon }) => (<div key={field}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <div className="relative">
                    <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"/>
                    <input type="text" value={formData[field]} onChange={(e) => handleChange(field, e.target.value)} disabled={!isEditing} className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-gray-50 disabled:text-gray-600 transition-colors"/>
                  </div>
                </div>))}
            </div>
            {infoFields.length === 0 && <p className="text-sm text-gray-500">No profile information available from login response.</p>}
          </div>
        </div>
      </div>
    </div>);
}
function CustomerProfile() {
    const defaultUser = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        phone: '0901 234 567',
        dob: '1995-08-15',
        address: '123 Lê Lợi, P. Bến Nghé, Quận 1, TP.HCM',
        tier: 'Silver',
        joinDate: 'Tháng 3, 2024',
        totalOrders: 48,
        totalSpend: '4,350,000đ',
    };
    const [user, setUser] = useState(defaultUser);
    const [editing, setEditing] = useState(false);
    const [showPw, setShowPw] = useState(false);
    const [saved, setSaved] = useState(false);
    const handleSave = () => {
        setEditing(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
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
            <p className="text-xs text-gray-400 mt-1">Thành viên từ {user.joinDate}</p>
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
              <button onClick={() => (editing ? handleSave() : setEditing(true))} className="flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white transition-colors">
                {editing ? <><Save className="w-4 h-4"/>Lưu</> : <><Edit className="w-4 h-4"/>Chỉnh sửa</>}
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


