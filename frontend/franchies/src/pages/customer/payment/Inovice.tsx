import { useLocation, useNavigate } from 'react-router-dom';

const Invoice = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Validate và parse invoiceId
  const rawInvoiceId = location.state?.invoiceId;
  const invoiceId: number = (() => {
    if (typeof rawInvoiceId === 'number' && !isNaN(rawInvoiceId)) {
      return rawInvoiceId;
    }
    if (typeof rawInvoiceId === 'string') {
      const parsed = parseInt(rawInvoiceId, 10);
      if (!isNaN(parsed) && parsed > 0) {
        return parsed;
      }
    }
    // Fallback: redirect về home nếu không có invoiceId hợp lệ
    console.error('Invalid invoiceId:', rawInvoiceId);
    navigate('/customer/home', { replace: true });
    return 0;
  })();

  // Early return nếu invoiceId không hợp lệ
  if (!invoiceId || invoiceId <= 0) {
    return null; // Component sẽ không render, navigate đã được gọi ở trên
  }

  const transaction = {
    id: `TXN-${invoiceId}-XYZ-9920`,
    date: 'Oct 24, 2023 • 10:45 AM',
    status: 'Thành công',
  };

  const paymentMethod = {
    last4: '4242',
    expiry: '12/26',
    earnedPoints: 416,
  };

  const items = [
    {
      id: 1,
      name: 'Velocity Runner X1',
      detail: 'Size: 10.5 | Màu: Đỏ Crimson',
      qty: 1,
      price: 120.0,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCwRu8lxx8hWTu_ml0oRZXd65uLYjPNIUw45v7xKEvJz1r2HGgixMnVSDozvDay5AHGFoaAGSmJxt5BCv2PlMdIKG2S2nBJ1GOqLZvLUK01WrWQ1FzG6FCmSHF3-cXyJk8OY8dcJooYn_9AgFtwxH0Ic7U7ehJgwZ1vBYLw6VSmh5uXoVIkQzuuzgdybi_htmJPm6-QblVBwOjhqyhY1MwN-ond_3raNpX0csaDXibqk1hU4N0AY4D9_nOBfJX_7vVVg3mXjwGmzY3C',
    },
    {
      id: 2,
      name: 'Horizon Minimalist Watch',
      detail: 'One Size | Màu: Bạc',
      qty: 1,
      price: 85.0,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuD-HtpH7DLewAJXrH98_TiMSO9Pt93Tbz2s0A2oCZjIESBovbdlRGmXokbXRIHsNwJbsJmb4tAYIUsKNVp4jiDdKZ55b48tjFnTfJ6vEW9G7ZdKic7t1tHJUS05TYAaOfc64JWF8X27el6Ks_acCdUnntBE0TSAjZxaUBvwv9x010lV4IvXBQUqWV1PfKHLHkxxXs_y7TEuLZfmz9pXZMZYiq85Z3NsLWJmVKGbJ549aDUxFNKXqmXj_oeG7AEpNhmpFWPGkq7TpwQq',
    },
    {
      id: 3,
      name: 'SonicPure Over-Ear Headphones',
      detail: 'Chống ồn | Màu: Đen Nhám',
      qty: 1,
      price: 199.0,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDLbJIUHZikWg-_Uk3CvNHeYCGkT9zAv0WEucEKoMqiEkJzkt2fz98fKoFYxows3oVEfVRA-JzBzpspyBTYySyomq7r1cjMSN54C9gPKpPDgeHjhQX6lJOO0KID0tMEMMIHaegCLmBSyVs4q2yAs87D8G7lwhIeY_0YGrvpTejKZ-v6iJ9f1nrQcYrqhwVLMcgin_5GqlCdd1eoknZQco7DVIt48IL9rJIRx5UPklke359rau4kaiDTm6LMR-cI053xdhFXXvd3v99h',
    },
  ];

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = 32.32;
  const discount = 20.0;
  const total = subtotal + tax - discount;

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-8 md:px-8">

        {/* ── Navigation Header ── */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 animate-fade-up">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm mb-2">
              <button
                onClick={() => navigate(-1)}
                className="hover:text-primary transition-colors flex items-center gap-1 border-0 bg-transparent p-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">arrow_back</span>
                Quay lại Đơn hàng
              </button>
              <span>/</span>
              <span>Chi tiết Giao dịch</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <h1 className="text-3xl font-black tracking-tight">Chi tiết Giao dịch</h1>
              <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded border border-dashed border-slate-300 dark:border-slate-600 inline-block">
                <p className="text-xs font-mono text-slate-600 dark:text-slate-400">
                  TRANSACTION ID: {transaction.id}
                </p>
              </div>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Đặt lúc {transaction.date}</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
            >
              <span className="material-symbols-outlined text-xl">print</span>
              In hoá đơn
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ── Left Column ── */}
          <div className="lg:col-span-2 space-y-8">

            {/* Payment Method Card */}
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl border border-slate-100 dark:border-slate-700/50">
              <div className="flex items-center gap-2 mb-4 text-primary">
                <span className="material-symbols-outlined">payments</span>
                <h3 className="font-bold uppercase tracking-wider text-xs">Phương Thức Thanh Toán</h3>
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-8 bg-slate-100 dark:bg-slate-700 rounded flex items-center justify-center">
                  <span className="material-symbols-outlined text-slate-500">credit_card</span>
                </div>
                <div>
                  <p className="font-semibold text-sm">Visa kết thúc {paymentMethod.last4}</p>
                  <p className="text-slate-500 dark:text-slate-400 text-xs">Hết hạn {paymentMethod.expiry}</p>
                </div>
              </div>
              <div className="flex justify-between text-sm text-primary">
                <span className="font-medium">Điểm tích lũy (Earned)</span>
                <span className="font-bold">+{paymentMethod.earnedPoints} pts</span>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center">
                <p className="text-xs text-slate-500 uppercase font-bold tracking-tighter">TRẠNG THÁI</p>
                {/* Animated success status */}
                <div className="flex items-center gap-1.5">
                  <div className="relative flex items-center justify-center">
                    <div className="absolute w-4 h-4 rounded-full bg-primary/30 animate-ring-ping" />
                    <span
                      className="material-symbols-outlined text-base text-primary animate-check-pop"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      check_circle
                    </span>
                  </div>
                  <p className="text-xs text-primary font-bold">{transaction.status}</p>
                </div>
              </div>
            </div>

            {/* Product List */}
            <div className="bg-white dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700/50 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700/50 flex justify-between items-center">
                <h3 className="font-bold">Danh sách sản phẩm</h3>
                <span className="text-slate-500 text-sm">{items.length} món</span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {items.map((item) => (
                  <div key={item.id} className="p-6 flex items-center gap-6">
                    <div className="size-24 rounded-lg bg-slate-100 dark:bg-slate-700 flex-shrink-0 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-grow">
                      <h4 className="font-bold text-lg">{item.name}</h4>
                      <p className="text-slate-500 dark:text-slate-400 text-sm mb-2">{item.detail}</p>
                      <div className="flex items-center gap-4">
                        <span className="text-sm px-2 py-0.5 bg-slate-100 dark:bg-slate-700 rounded text-slate-600 dark:text-slate-300 font-medium">
                          SL: {item.qty}
                        </span>
                        <span className="font-bold text-primary">${item.price.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="hidden md:block">
                      <button className="text-slate-400 hover:text-primary transition-colors border-0 bg-transparent p-0 cursor-pointer">
                        <span className="material-symbols-outlined">rate_review</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right Column – Order Summary ── */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700/50 sticky top-8">
              <div className="p-6 border-b border-slate-100 dark:border-slate-700/50">
                <h3 className="font-black text-xl tracking-tight">Tóm tắt Giao dịch</h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Tạm tính ({items.length} sản phẩm)</span>
                  <span className="font-semibold">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Phí vận chuyển</span>
                  <span className="text-primary font-bold">MIỄN PHÍ</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Thuế ước tính</span>
                  <span className="font-semibold">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-primary">
                  <span className="font-medium">Giảm giá (HELLO20)</span>
                  <span className="font-bold">-${discount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-primary">
                  <span className="font-medium">Điểm tích lũy (Earned)</span>
                  <span className="font-bold">+{paymentMethod.earnedPoints} pts</span>
                </div>
                <div className="pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center">
                  <span className="font-black text-lg">Tổng</span>
                  <span className="font-black text-2xl text-primary tracking-tighter">${total.toFixed(2)}</span>
                </div>
              </div>
              <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-b-xl space-y-3">
                <div className="flex items-center gap-3 p-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700">
                  <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined">verified_user</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold">Bảo vệ người mua</p>
                    <p className="text-[10px] text-slate-500">Giao dịch của bạn được bảo mật</p>
                  </div>
                </div>
                <p className="text-[10px] text-center text-slate-400 px-4">
                  Cần hỗ trợ?{' '}
                  <a className="text-primary hover:underline" href="#">Liên hệ hỗ trợ</a>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Footer ── */}
        <footer className="mt-12 text-center text-slate-400 dark:text-slate-500 text-sm border-t border-slate-200 dark:border-slate-800 pt-8">
          <p>© 2024 ShopEase. Bảo lưu mọi quyền.</p>
        </footer>
      </div>
    </div>
  );
};

export default Invoice;
