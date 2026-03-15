import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Coffee, Lock, Mail, Eye, EyeOff, Loader, AlertCircle } from 'lucide-react';
import { RegisterModal } from '../../components/RegisterModal';
import { useAuth } from '../../context/AuthContext';

export function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isRegisterOpen, setIsRegisterOpen] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login, loading } = useAuth();

    const roles = [
        { id: 'customer', label: 'Customer', description: 'Loyalty and orders' },
        { id: 'manager', label: 'Manager', description: 'Store operations' },
        { id: 'supplier', label: 'Supplier', description: 'Supply chain management' },
        { id: 'franchise', label: 'Franchise Owner', description: 'Manage franchise operations' },
    ];

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        if (!email || !password) {
            setError('Please enter email and password');
            return;
        }

        const result = await login(email, password);
        if (result.success) {
            // Redirect based on role
            const roleRoutes = {
                manager: '/manager/profile',
                supplier: '/supplier/products',
                customer: '/customer/profile',
                franchise: '/manager/profile', // or appropriate franchisee route
            };
            navigate(roleRoutes[result.role] || '/');
        } else {
            setError(result.message || 'Invalid email or password');
        }
    };
    return (<div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 items-center">
        {/* Left Side - Branding */}
        <div className="hidden md:block">
          <div className="bg-gradient-to-br from-amber-900 to-amber-950 rounded-3xl p-12 text-white">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-amber-600 p-3 rounded-xl">
                <Coffee className="w-8 h-8"/>
              </div>
              <div>
                <h1 className="text-3xl font-bold">Capital Coffee</h1>
                <p className="text-amber-300">Supply Chain Management</p>
              </div>
            </div>
            
            <div className="space-y-6 mt-12">
              <div className="flex items-start gap-4">
                <div className="bg-amber-800 p-2 rounded-lg">
                  <Lock className="w-5 h-5"/>
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Secure Access</h3>
                  <p className="text-sm text-amber-200">Role-based authentication with enterprise-grade security</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="bg-amber-800 p-2 rounded-lg">
                  <Coffee className="w-5 h-5"/>
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Unified Platform</h3>
                  <p className="text-sm text-amber-200">Manage franchises, inventory, and compliance in one place</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="bg-amber-800 p-2 rounded-lg">
                  <Mail className="w-5 h-5"/>
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Real-time Insights</h3>
                  <p className="text-sm text-amber-200">IoT-enabled tracking and predictive analytics</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
            <p className="text-gray-600">Sign in to access your dashboard</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="sarah.johnson@email.com" className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent" required/>
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                <input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent" required/>
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff className="w-5 h-5"/> : <Eye className="w-5 h-5"/>}
                </button>
              </div>
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="w-4 h-4 text-amber-600 border-gray-300 rounded focus:ring-amber-500"/>
                <span className="text-sm text-gray-600">Remember me</span>
              </label>
              <button 
                type="button"
                onClick={() => navigate('/forgot-password')}
                className="text-sm text-amber-600 hover:text-amber-700 font-medium transition-colors"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <button type="submit" disabled={loading} className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>

            {/* Demo Credentials */}
            <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
              <p className="text-xs text-amber-900 mb-3 font-medium">📝 Test Credentials:</p>
              <div className="space-y-2 text-xs text-amber-800">
                <div><strong>Customer:</strong> sarah.johnson@email.com / customer123</div>
                <div><strong>Manager:</strong> michael.chen@capitalcoffee.com / manager123</div>
                <div><strong>Supplier:</strong> robert.williams@supplierco.com / supplier123</div>
                <div><strong>Franchise:</strong> emily.rodriguez@capitalcoffee.com / franchise123</div>
              </div>
            </div>

            {/* Register Link */}
            <div className="text-center mt-6">
              <p className="text-sm text-gray-600">
                Chưa có tài khoản?{' '}
                <button
                  type="button"
                  onClick={() => setIsRegisterOpen(true)}
                  className="text-amber-600 hover:text-amber-700 font-medium"
                >
                  Đăng kí ngay
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>

      {/* Register Modal */}
      <RegisterModal open={isRegisterOpen} onOpenChange={setIsRegisterOpen} />
    </div>);
}
