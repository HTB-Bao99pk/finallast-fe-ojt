import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Coffee, Mail, ArrowLeft, CheckCircle, Loader } from 'lucide-react';

export function ForgotPassword() {
  const [email, setEmail] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Please enter your email');
      return;
    }

    setLoading(true);

    // Simulate API call to send reset password email
    setTimeout(() => {
      setSuccess(true);
      setLoading(false);
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 items-center">
        {/* Left Side - Info */}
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

            <div className="mt-12 space-y-6">
              <div>
                <h3 className="text-xl font-semibold mb-4 text-white">Quên m?t kh?u?</h3>
                <p className="text-amber-100 leading-relaxed">
                  Nh?p d?a ch? email dã dang ký. Chúng tôi s? g?i cho b?n m?t liên k?t d? d?t l?i m?t kh?u.
                </p>
              </div>

              <div className="bg-amber-800/50 rounded-lg p-4 border border-amber-700">
                <p className="text-sm text-amber-100">
                  ?? Liên k?t d?t l?i m?t kh?u s? h?t h?n sau 30 phút vì lý do b?o m?t.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12">
          {/* Back to Login Link */}
          <button
            onClick={() => navigate('/login')}
            className="flex items-center gap-2 text-amber-600 hover:text-amber-700 font-medium mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay l?i dang nh?p
          </button>

          {!success ? (
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Quên m?t kh?u</h2>
                <p className="text-gray-600">
                  Nh?p email d? nh?n liên k?t d?t l?i m?t kh?u
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                    {error}
                  </div>
                )}

                {/* Email Input */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Ð?a ch? Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                      placeholder="john@capitalcoffee.com"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      required
                    />
                  </div>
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
                      Ðang g?i...
                    </>
                  ) : (
                    'G?i liên k?t d?t l?i m?t kh?u'
                  )}
                </button>

                {/* Info Box */}
                <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                  <p className="text-xs text-amber-900">
                    ?? <strong>Tip:</strong> N?u không tìm th?y email, hãy ki?m tra thu m?c Spam ho?c Junk c?a b?n.
                  </p>
                </div>
              </form>
            </>
          ) : (
            <div className="text-center space-y-6">
              <div className="flex justify-center">
                <CheckCircle className="w-16 h-16 text-green-500" />
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Email dã du?c g?i!
                </h2>
                <p className="text-gray-600 mb-4">
                  Vui lòng ki?m tra email c?a b?n d? nh?n liên k?t d?t l?i m?t kh?u.
                </p>
                <p className="text-sm text-gray-500">
                  Liên k?t s? h?t h?n sau 30 phút.
                </p>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600 mb-4">
                  Quay tr? l?i trang dang nh?p trong{' '}
                  <span className="font-semibold text-amber-600">3 giây</span>...
                </p>
                <button
                  onClick={() => navigate('/login')}
                  className="text-amber-600 hover:text-amber-700 font-medium"
                >
                  Quay l?i ngay
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

