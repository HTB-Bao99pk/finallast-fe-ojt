import { useNavigate, useLocation } from 'react-router-dom';

const PaymentFailed = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const orderInfo = {
    orderNumber: (location.state as { orderNumber?: string })?.orderNumber ?? '#ORD-20239482',
    total: (location.state as { total?: number })?.total ?? 2450000,
  };

  const formatVND = (amount: number) => amount.toLocaleString('vi-VN');

  const failureReasons = [
    {
      icon: 'account_balance_wallet',
      title: 'Số dư không đủ',
      desc: 'Tài khoản của bạn không đủ số dư để thực hiện giao dịch này.',
    },
    {
      icon: 'event_busy',
      title: 'Thẻ hết hạn hoặc bị khóa',
      desc: 'Thẻ thanh toán của bạn có thể đã hết hạn hoặc bị ngân hàng khóa tạm thời.',
    },
    {
      icon: 'sync_problem',
      title: 'Lỗi kết nối mạng',
      desc: 'Quá trình thanh toán bị gián đoạn do sự cố kết nối đường truyền.',
    },
  ];

  return (
    <div className="min-h-screen bg-background-light font-display flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className="material-symbols-outlined text-primary text-3xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              shopping_cart
            </span>
            <span className="text-xl font-bold text-gray-900 tracking-tight">Thanh toán</span>
          </div>
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            <span className="material-symbols-outlined text-base">help_outline</span>
            Hỗ trợ
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-start justify-center py-10 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-lg animate-fade-up">
          {/* Status card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
            {/* Icon */}
            <div className="relative inline-flex items-center justify-center mb-6">
              <span
                className="absolute inline-block w-28 h-28 rounded-full bg-red-100 animate-ring-ping-red"
                aria-hidden="true"
              />
              <span
                className="material-symbols-outlined text-red-500 text-7xl animate-cancel-pop"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                cancel
              </span>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-2">Thanh toán thất bại</h1>
            <p className="text-gray-500 text-sm mb-6">
              Rất tiếc, giao dịch của bạn không thể hoàn tất. Vui lòng kiểm tra thông tin và thử
              lại.
            </p>

            {/* Order summary */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-500">Mã đơn hàng</span>
                <span className="text-sm font-semibold text-gray-900">{orderInfo.orderNumber}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-500">Số tiền</span>
                <span className="text-sm font-semibold text-red-500">
                  {formatVND(orderInfo.total)} VND
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Trạng thái</span>
                <span className="inline-flex items-center gap-1 text-xs font-medium bg-red-100 text-red-600 px-2.5 py-1 rounded-full">
                  <span
                    className="material-symbols-outlined text-xs"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    error
                  </span>
                  Thất bại
                </span>
              </div>
            </div>

            {/* Failure reasons */}
            <div className="text-left mb-6">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                Nguyên nhân có thể xảy ra
              </p>
              <ul className="space-y-3">
                {failureReasons.map((reason) => (
                  <li key={reason.icon} className="flex items-start gap-3">
                    <span
                      className="material-symbols-outlined text-red-400 text-xl mt-0.5 flex-shrink-0"
                      style={{ fontVariationSettings: "'FILL' 0" }}
                    >
                      {reason.icon}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{reason.title}</p>
                      <p className="text-xs text-gray-500">{reason.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <button
                onClick={() => navigate('/')}
                className="flex-1 flex items-center justify-center gap-2 bg-primary text-white text-sm font-semibold py-3 px-5 rounded-xl hover:opacity-90 transition-opacity"
              >
                <span className="material-symbols-outlined text-base">refresh</span>
                Thử lại thanh toán
              </button>
              <button
                onClick={() => navigate('/')}
                className="flex-1 flex items-center justify-center gap-2 bg-slate-100 text-slate-700 text-sm font-semibold py-3 px-5 rounded-xl hover:bg-slate-200 transition-colors"
              >
                <span className="material-symbols-outlined text-base">support_agent</span>
                Liên hệ hỗ trợ
              </button>
            </div>

            {/* Back link */}
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 transition-colors"
            >
              <span className="material-symbols-outlined text-base">arrow_back</span>
              Quay về trang chủ
            </button>
          </div>

          {/* Footer trust badge */}
          <div className="mt-6 flex items-center justify-center gap-4 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-base text-green-500">
                verified_user
              </span>
              Bảo mật SSL 256-bit
            </span>
            <span className="flex items-center gap-1">
              <span
                className="material-symbols-outlined text-base text-blue-500"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                credit_card
              </span>
              Visa / Mastercard / MoMo
            </span>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PaymentFailed;
 