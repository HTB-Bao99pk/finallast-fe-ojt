import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Coffee, Lock, Mail, Eye, EyeOff } from 'lucide-react';
import { toast } from 'react-toastify';
import { getProductsBySupplierId } from '../../api/supplierApi';

export function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [selectedRole, setSelectedRole] = useState('');
    const navigate = useNavigate();
    const { login } = useAuth();
    const [loading, setLoading] = useState(false);
    const roles = [
      { id: 'ADMIN', label: 'Admin', description: 'Full system access' },
      { id: 'MANAGER', label: 'Manager', description: 'Manage operations' },
      { id: 'STAFF', label: 'Staff', description: 'Operational staff' },
      { id: 'CUSTOMER', label: 'Customer', description: 'Loyalty and orders' },
    ];

    const normalizeRole = (role) => String(role || '').trim().toUpperCase().replace(/^ROLE_/, '');
    const redirectMap = {
      ADMIN: '/admin',
      MANAGER: '/manager',
      CUSTOMER: '/customer',
      STAFF: '/staff',
      SUPPLIER: '/supplier/products',
    };

    const handleLogin = async (e) => {
      e.preventDefault();
      setLoading(true);
      try {
        const user = await login(email, password);
        // Always trust role from backend response; selectedRole is only a UI hint.
        const role = normalizeRole(user?.role) || normalizeRole(selectedRole) || 'CUSTOMER';
        console.debug('[Login] resolved role + redirect:', { role, redirect: redirectMap[role], user });

        if (role === 'SUPPLIER') {
          const supplierId = user?.supplierId || user?.id;
          if (supplierId !== null && supplierId !== undefined && supplierId !== '') {
            try {
              await getProductsBySupplierId(supplierId, { page: 0, size: 10 });
            } catch (prefetchError) {
              console.warn('[Login] Supplier products prefetch failed:', prefetchError);
            }
          }
        }
        
        // Show success notification
        toast.success(`Welcome back, ${user?.username || 'User'}! Login successful.`, {
          position: 'top-right',
          autoClose: 3000,
        });
        
        // Set flag for dashboard notification
        sessionStorage.setItem('login_success', 'true');
        // Save user session
        localStorage.setItem('user_session', JSON.stringify({
          userId: user?.id,
          userName: user?.username || user?.name || 'Unknown',
          loginTime: new Date().toISOString(),
        }));
        
        navigate(redirectMap[role] || '/');
      } catch (err) {
        console.error(err);
        const errorMessage = err.message || 'Login failed. Please check your credentials.';
        
        // Show error notification
        toast.error(errorMessage, {
          position: 'top-right',
          autoClose: 3000,
        });
      } finally {
        setLoading(false);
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
            {/* Role Selection */}
            <div>
              <p className="block text-sm font-medium text-gray-700 mb-3">
                Select Your Role
              </p>
              <div className="grid grid-cols-2 gap-3">
                {roles.map((role) => (<button key={role.id} type="button" onClick={() => setSelectedRole(role.id)} className={`p-4 border-2 rounded-lg text-left transition-all ${selectedRole === role.id
                ? 'border-amber-600 bg-amber-50'
                : 'border-gray-200 hover:border-gray-300'}`}>
                    <p className="font-medium text-gray-900 text-sm">{role.label}</p>
                    <p className="text-xs text-gray-500 mt-1">{role.description}</p>
                  </button>))}
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@capitalcoffee.com" className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent" required/>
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
              <Link to="/forgot-password" className="text-sm text-amber-600 hover:text-amber-700 font-medium">
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <button disabled={loading} type="submit" className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-3 rounded-lg transition-colors">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            {/* Sign Up Link */}
            <div className="text-center mt-6 pt-6 border-t border-gray-200">
              <p className="text-gray-600">
                Don't have an account?{' '}
                <Link to="/register" className="text-amber-600 hover:text-amber-700 font-semibold">
                  Sign up
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>);
}
