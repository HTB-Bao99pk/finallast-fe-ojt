import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Coffee, Lock, Eye, EyeOff, CheckCircle, Loader } from 'lucide-react';
import forgotPasswordService from '../../services/ForgotPasswordService';

export function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [token, setToken] = useState<string>('');

  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Verify token on mount
  useEffect(() => {
    const resetToken = searchParams.get('token');

    if (!resetToken) {
      setError('Liên kết đặt lại không hợp lệ. Không có token.');
      setTokenValid(false);
      setVerifying(false);
      return;
    }

    setToken(resetToken);

    // Verify token is valid
    const verifyToken = async () => {
      try {
        console.log('[ResetPassword] Verifying token...');
        const result = await forgotPasswordService.verifyResetToken(resetToken);

        if (result.valid) {
          console.log('[ResetPassword] ✅ Token is valid');
          setTokenValid(true);
        } else {
          setError(result.message || 'Token không hợp lệ hoặc đã hết hạn');
          setTokenValid(false);
        }
      } catch (err: any) {
        console.error('[ResetPassword] Token verification error:', err);
        setError('Không thể xác minh liên kết đặt lại');
        setTokenValid(false);
      } finally {
        setVerifying(false);
      }
    };

    verifyToken();
  }, [searchParams]);

  const validateForm = (): boolean => {
    setError('');

    if (!formData.newPassword.trim()) {
      setError('Vui lòng nhập mật khẩu mới');
      return false;
    }

    if (formData.newPassword.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự');
      return false;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('Mật khẩu không trùng khớp');
      return false;
    }

    const hasUpperCase = /[A-Z]/.test(formData.newPassword);
    const hasLowerCase = /[a-z]/.test(formData.newPassword);
    const hasNumbers = /\d/.test(formData.newPassword);

    if (!hasUpperCase || !hasLowerCase || !hasNumbers) {
      setError('Mật khẩu phải chứa chữ hoa, chữ thường và số');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      console.log('[ResetPassword] Resetting password...');

      const result = await forgotPasswordService.resetPassword({
        token,
        newPassword: formData.newPassword,
        confirmPassword: formData.confirmPassword,
      });

      console.log('[ResetPassword] ✅ Password reset success:', result.message);
      setSuccess(true);

      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err: any) {
      const message = err?.message || 'Không thể đặt lại mật khẩu';
      console.error('[ResetPassword] Error:', message);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  // Verifying token...
  if (verifying) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-3xl shadow-xl p-8 text-center space-y-6">
            <div className="flex justify-center">
              <Loader className="w-12 h-12 text-amber-600 animate-spin" />
            </div>
            <p className="text-gray-600">Đang xác minh liên kết...</p>
          </div>
        </div>
      </div>
    );
  }

  // Token is invalid
  if (!tokenValid) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-3xl shadow-xl p-8 text-center space-y-6">
            <div className="flex justify-center">
              <div className="bg-red-100 rounded-full p-4">
                <svg
                  className="w-8 h-8 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Liên kết không hợp lệ</h2>
              <p className="text-gray-600 mb-2">{error}</p>
              <p className="text-sm text-gray-500">
                Liên kết đặt lại hết hạn sau 30 phút. Vui lòng yêu cầu liên kết mới.
              </p>
            </div>

            <Link
              to="/forgot-password"
              className="inline-block bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-6 rounded-lg transition-colors"
            >
              Yêu cầu liên kết mới
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Reset successful
  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-3xl shadow-xl p-8 text-center space-y-6">
            <div className="flex justify-center">
              <CheckCircle className="w-16 h-16 text-green-500" />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Mật khẩu đặt lại thành công!
              </h2>
              <p className="text-gray-600">
                Mật khẩu của bạn đã được đặt lại. Đăng nhập bằng mật khẩu mới.
              </p>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-900">
                Chuyển hướng đến trang đăng nhập trong{' '}
                <span className="font-semibold">3 giây</span>...
              </p>
            </div>

            <Link
              to="/login"
              className="inline-block text-amber-600 hover:text-amber-700 font-medium"
            >
              Đăng nhập ngay
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Reset form
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 items-center">
        {/* Left Side - Branding */}
        <div className="hidden md:block">
          <div className="bg-gradient-to-br from-amber-900 to-amber-950 rounded-3xl p-12 text-white">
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
              <div>
                <h3 className="text-xl font-semibold mb-4 text-white">
                  Đặt lại mật khẩu
                </h3>
                <p className="text-amber-100 leading-relaxed">
                  Tạo mật khẩu mạnh để bảo vệ tài khoản của bạn. Đảm bảo sử dụng công sở chữ hoa, chữ thường và số.
                </p>
              </div>

              <div className="bg-amber-800/50 rounded-lg p-4 border border-amber-700">
                <p className="text-sm text-amber-100">
                  ⚠️ Giữ bảo mật mật khẩu của bạn và không bao lộ cho ai.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Đặt lại mật khẩu</h2>
            <p className="text-gray-600">Nhập mật khẩu mới của bạn</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Error Alert */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* New Password */}
            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">
                Mật khẩu mới
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  id="newPassword"
                  type={showPassword ? 'text' : 'password'}
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleChange}
                  placeholder="Nhập mật khẩu mới"
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                Xác nhận mật khẩu
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Xác nhận mật khẩu"
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Password Requirements */}
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-xs font-medium text-blue-900 mb-2">Mật khẩu cầu:</p>
              <ul className="text-xs text-blue-800 space-y-1">
                <li>✓ Ít nhất 6 ký tự</li>
                <li>✓ Chữ hoa (A-Z)</li>
                <li>✓ Chữ thường (a-z)</li>
                <li>✓ Số (0-9)</li>
              </ul>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Đang đặt lại...
                </>
              ) : (
                'Đặt lại mật khẩu'
              )}
            </button>

            {/* Login Link */}
            <div className="text-center pt-4">
              <p className="text-sm text-gray-600">
                Nhớ mật khẩu rồi?{' '}
                <Link to="/login" className="text-amber-600 hover:text-amber-700 font-medium">
                  Đăng nhập
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
