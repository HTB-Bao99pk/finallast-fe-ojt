import { useState } from 'react';
import { UserRound, Mail, Phone, MapPin, Camera, Save, Eye, EyeOff } from 'lucide-react';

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

export default function CustomerProfilePage() {
  const [user, setUser] = useState(defaultUser);
  const [editing, setEditing] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Tài khoản của tôi</h1>
        <p className="text-gray-600 mt-1">Quản lý thông tin cá nhân và bảo mật.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Avatar + stats */}
        <div className="xl:col-span-1 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col items-center text-center">
            <div className="relative mb-4">
              <div className="w-24 h-24 rounded-full bg-amber-600 flex items-center justify-center text-white text-3xl font-bold">
                JD
              </div>
              <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-sm">
                <Camera className="w-4 h-4 text-gray-500" />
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

        {/* Profile form */}
        <div className="xl:col-span-2 space-y-5">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-gray-900">Thông tin cá nhân</h2>
              {editing ? (
                <div className="flex gap-2">
                  <button onClick={() => setEditing(false)} className="text-sm text-gray-500 hover:text-gray-700 font-medium">Hủy</button>
                  <button onClick={handleSave} className="flex items-center gap-1.5 text-sm bg-amber-600 hover:bg-amber-700 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors">
                    <Save className="w-3.5 h-3.5" /> Lưu
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setEditing(true)}
                  className="text-sm text-amber-600 hover:text-amber-700 font-medium transition-colors"
                >
                  Chỉnh sửa
                </button>
              )}
            </div>

            {saved && (
              <div className="mb-4 bg-emerald-50 text-emerald-700 text-sm rounded-lg px-4 py-2.5 font-medium">
                ✓ Đã lưu thay đổi thành công.
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { label: 'Họ và tên', key: 'name', icon: <UserRound className="w-4 h-4" />, type: 'text' },
                { label: 'Email', key: 'email', icon: <Mail className="w-4 h-4" />, type: 'email' },
                { label: 'Số điện thoại', key: 'phone', icon: <Phone className="w-4 h-4" />, type: 'tel' },
                { label: 'Ngày sinh', key: 'dob', icon: null, type: 'date' },
              ].map(({ label, key, icon, type }) => (
                <div key={key}>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">{label}</label>
                  <div className="relative">
                    {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</span>}
                    <input
                      type={type}
                      value={(user as unknown as Record<string, string>)[key]}
                      disabled={!editing}
                      onChange={(e) => setUser({ ...user, [key]: e.target.value })}
                      className={`w-full ${icon ? 'pl-9' : 'pl-3'} pr-3 py-2.5 rounded-lg border text-sm transition-colors ${editing ? 'border-amber-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500' : 'border-gray-100 bg-gray-50 text-gray-700 cursor-default'}`}
                    />
                  </div>
                </div>
              ))}
              <div className="sm:col-span-2">
                <label htmlFor="address" className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">Địa chỉ</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="address"
                    type="text"
                    value={user.address}
                    disabled={!editing}
                    onChange={(e) => setUser({ ...user, address: e.target.value })}
                    className={`w-full pl-9 pr-3 py-2.5 rounded-lg border text-sm transition-colors ${editing ? 'border-amber-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500' : 'border-gray-100 bg-gray-50 text-gray-700 cursor-default'}`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Change password */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Đổi mật khẩu</h2>
            <div className="space-y-3 max-w-sm">
              {['Mật khẩu hiện tại', 'Mật khẩu mới', 'Xác nhận mật khẩu mới'].map((label) => (
                <div key={label}>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">{label}</label>
                  <div className="relative">
                    <input
                      type={showPw ? 'text' : 'password'}
                      placeholder="••••••••"
                      className="w-full pr-10 pl-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(!showPw)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              ))}
              <button className="mt-1 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-5 py-2.5 transition-colors">
                Cập nhật mật khẩu
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
