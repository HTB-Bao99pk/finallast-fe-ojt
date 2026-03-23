import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle,
  Coffee,
  Eye,
  EyeOff,
  Lock,
  Loader,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import { register, registerCustomer } from '../../features/auth/api/authApi';

type RegisterForm = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  address: string;
  phone: string;
  role: string;
  franchiseId: string;
};

const REGISTRATION_ROLES = [
  {
    value: 'CUSTOMER',
    label: 'Customer',
    description: 'Loyalty program & personalized offers',
  },
  {
    value: 'STAFF',
    label: 'Staff',
    description: 'Serve guests and manage shift tasks',
  },
  {
    value: 'MANAGER',
    label: 'Manager',
    description: 'Oversee store operations and teams',
  },
  {
    value: 'ADMIN',
    label: 'Admin',
    description: 'System configuration and franchise oversight',
  },
];

const FRANCHISE_OPTIONS = [
  { id: '3fa85f64-5717-4562-b3fc-2c963f66afa6', label: 'Capital Coffee Saigon' },
  { id: 'd061c003-4593-4a3b-b9f5-eec2b6323cf9', label: 'Capital Coffee Hanoi' },
];

export function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState<RegisterForm>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    address: '',
    phone: '',
    role: REGISTRATION_ROLES[0].value,
    franchiseId: FRANCHISE_OPTIONS[0].id,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange =
    (field: keyof RegisterForm) => (event: ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
    };

  const handleRoleSelect = (role: string) => {
    setForm((prev) => ({ ...prev, role }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!form.name || !form.email || !form.password || !form.confirmPassword || !form.phone) {
      setError('Vui lòng điền đủ thông tin bắt buộc.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Mật khẩu và xác nhận mật khẩu phải giống nhau.');
      return;
    }

    // Validate phone format (Vietnamese phone)
    const phoneRegex = /^0\d{9,10}$/; // Vietnamese format: 0 followed by 9-10 digits
    if (!phoneRegex.test(form.phone.trim())) {
      setError('Số điện thoại không hợp lệ. Vui lòng nhập số điện thoại theo định dạng 0xxxxxxxxx');
      return;
    }

    setLoading(true);
    try {
      if (form.role === 'CUSTOMER') {
        // Customer registration needs all fields
        await registerCustomer({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          address: form.address.trim(),
          phone: form.phone.trim(),
          role: form.role,
          franchiseId: form.franchiseId,
        });
      } else {
        // Staff/Manager/Admin registration
        await register({
          email: form.email.trim(),
          password: form.password,
          fullName: form.name.trim(),
          role: form.role,
        });
      }

      // Track registration event (only flag, no PII)
      localStorage.setItem('user_registered', JSON.stringify({
        timestamp: new Date().toISOString(),
        activity: 'Registration',
      }));

      setSuccess(true);
    } catch (err) {
      setError((err as any)?.message || 'Không thể hoàn tất đăng ký lúc này. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 items-center">
        <div className="hidden md:block">
          <div className="bg-gradient-to-br from-amber-900 to-amber-950 rounded-3xl p-12 text-white shadow-2xl">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-amber-600 p-3 rounded-xl">
                <Coffee className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Capital Coffee</h1>
                <p className="text-amber-300">Supply Chain Management</p>
              </div>
            </div>

            <div className="space-y-6 mt-12">
              <div className="text-white/80 leading-relaxed">
                <h3 className="text-xl font-semibold mb-4">Join the ecosystem</h3>
                <p>
                  Sign up to manage sales, track inventory, or unlock exclusive member benefits from Capital Coffee.
                </p>
              </div>
              <div className="bg-amber-800/50 rounded-lg p-4 border border-amber-700">
                <p className="text-sm text-amber-100">
                  Every account is tied to a specific role (Customer, Staff, Manager, Admin) to keep access aligned with
                  business purpose.
                </p>
              </div>
              <div className="bg-amber-800/50 rounded-lg p-4 border border-amber-700">
                <p className="text-sm text-amber-100">
                  Data is secured to enterprise standards; reach out to the operations team if you need help.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12">
          <button
            onClick={() => navigate('/login')}
            className="flex items-center gap-2 text-amber-600 hover:text-amber-700 font-medium mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại đăng nhập
          </button>

          {!success ? (
            <>
              <div className="mb-6">
                <h2 className="text-3xl font-bold text-gray-900 mb-1">Tạo tài khoản mới</h2>
                <p className="text-gray-600 text-sm">Chọn vai trò phù hợp để bắt đầu.</p>
              </div>

              <form className="space-y-6" onSubmit={handleSubmit}>
                {error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div>
                <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="name">
                  Họ tên
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      id="name"
                      type="text"
                      value={form.name}
                      onChange={handleChange('name')}
                      placeholder="Nguyễn Văn A"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="email">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange('email')}
                      placeholder="john@capitalcoffee.com"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Vai trò</label>
                  <div className="grid grid-cols-2 gap-3">
                    {REGISTRATION_ROLES.map((roleOption) => (
                      <button
                        key={roleOption.value}
                        type="button"
                        onClick={() => handleRoleSelect(roleOption.value)}
                        className={`p-4 border rounded-xl text-left transition-all ${
                          form.role === roleOption.value
                            ? 'border-amber-500 bg-amber-50 shadow-inner'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <p className="text-sm font-medium text-gray-900">{roleOption.label}</p>
                        <p className="text-xs text-gray-500 mt-1">{roleOption.description}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="password">
                    Mật khẩu
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={handleChange('password')}
                      placeholder="Ít nhất 8 kí tự"
                      className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Tối thiểu 8 ký tự, bao gồm chữ và số.</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="confirmPassword">
                    Xác nhận mật khẩu
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={form.confirmPassword}
                      onChange={handleChange('confirmPassword')}
                      placeholder="Gõ lại mật khẩu"
                      className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div>
                <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="address">
                  Địa chỉ
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    id="address"
                    type="text"
                    value={form.address}
                    onChange={handleChange('address')}
                    placeholder="Ví dụ: 74 Pasteur, Q.1, TP. HCM"
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="phone">
                  Số điện thoại
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    id="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange('phone')}
                    placeholder="Ví dụ: 0986123456"
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="franchiseId">
                  Cửa hàng liên kết
                </label>
                <select
                  id="franchiseId"
                  value={form.franchiseId}
                  onChange={(event) => setForm((prev) => ({ ...prev, franchiseId: event.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                >
                  {FRANCHISE_OPTIONS.map((franchise) => (
                    <option key={franchise.id} value={franchise.id}>
                      {franchise.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Đang gửi yêu cầu...
                    </>
                  ) : (
                    'Đăng ký tài khoản'
                  )}
                </button>

                <p className="text-xs text-gray-500 text-center">
                  Bằng việc đăng ký, bạn đồng ý với{' '}
                  <span className="text-amber-600 font-semibold">Chính sách bảo mật</span> và{' '}
                  <span className="text-amber-600 font-semibold">Điều khoản sử dụng</span>.
                </p>
              </form>
            </>
          ) : (
            <div className="text-center space-y-6">
              <div className="flex justify-center">
                <CheckCircle className="w-16 h-16 text-emerald-500" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Đăng ký thành công!</h2>
                <p className="text-gray-600 mb-2">
                  Vui lòng kiểm tra email để xác nhận tài khoản. Nếu đang đăng ký Staff/Manager/Admin, quản trị sẽ
                  phê duyệt trong vòng 24h.
                </p>
                <p className="text-sm text-gray-500">
                  Nếu không thấy email, kiểm tra thư mục Spam hoặc yêu cầu gửi lại trên trang đăng nhập.
                </p>
              </div>
              <div className="pt-4 border-t border-gray-200">
                <button
                  onClick={() => navigate('/login')}
                  className="text-amber-600 hover:text-amber-700 font-medium"
                >
                  Tiếp tục đăng nhập
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
