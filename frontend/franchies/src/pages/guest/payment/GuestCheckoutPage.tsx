import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import invoiceService from "@/services/InvoiceService";
import PaymentService from "@/services/PaymentService";

type GuestCartItem = {
  productId: string;
  supplierId: string;
  size?: string;
  quantity: number;
  price: number;
  title?: string;
};

const CART_STORAGE_KEY = "guest_cart";

const parseQuery = (query: URLSearchParams) => {
  const raw = query.get("items");
  if (!raw) return [];
  try {
    return JSON.parse(raw) as GuestCartItem[];
  } catch {
    return [];
  }
};

const readCart = () => {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(CART_STORAGE_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
};

const clearCart = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem(CART_STORAGE_KEY);
  }
};

const formatVND = (amount: number) => amount.toLocaleString('vi-VN');

export default function GuestCheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const items = useMemo(() => {
    const parsed = parseQuery(params);
    if (parsed.length) return parsed;
    return readCart();
  }, [params]);

  const [loading, setLoading] = useState(false);

  // Tính toán
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const estimatedTax = subtotal * 0.1; // 10% thuế
  const totalAmount = subtotal + estimatedTax;

  const handlePay = async () => {
    setLoading(true);
    try {
      const { data } = await invoiceService.postCreateInvoice({
        customerId: "guest",
        items,
      });

      // Validate và parse invoiceId từ response
      let invoiceId: number;
      const rawInvoiceId = data?.invoiceId ?? data;
      if (typeof rawInvoiceId === 'number' && !isNaN(rawInvoiceId)) {
        invoiceId = rawInvoiceId;
      } else if (typeof rawInvoiceId === 'string') {
        invoiceId = parseInt(rawInvoiceId, 10);
        if (isNaN(invoiceId) || invoiceId <= 0) {
          throw new Error(`Invalid invoiceId received: ${rawInvoiceId}`);
        }
      } else {
        throw new Error(`Invalid invoiceId type: ${typeof rawInvoiceId}`);
      }

      await invoiceService.postCheckout({ invoiceId });
      const payUrl = await PaymentService.postPayment({ invoiceId });
      if (payUrl) {
        window.location.href = payUrl as unknown as string;
      }
      clearCart();
    } catch (error) {
      console.error("Guest checkout failed", error);
      alert('Thanh toán thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  if (!items.length) {
    return (
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 antialiased">
        <main className="flex w-full flex-1 flex-col items-center justify-center px-10 py-10">
          <div className="text-center">
            <div className="mb-4 inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full">
              <span className="material-symbols-outlined text-3xl text-slate-400">shopping_cart</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Giỏ hàng trống</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">Không có sản phẩm trong đơn. Mời chọn món để thực hiện thanh toán.</p>
            <button
              onClick={() => navigate('/menu')}
              className="px-6 py-3 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors"
            >
              Về trang menu
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 antialiased">

      {/* ── Main ── */}
      <main className="flex w-full flex-1 flex-col px-10 py-10">

        <div className="flex flex-col lg:flex-row gap-10 items-start">

          {/* ── Left column ── */}
          <div className="flex-1 w-full">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Thanh Toán Khách</h1>
              <span className="px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-500 text-xs font-bold rounded-full uppercase tracking-wider">
                Guest Checkout
              </span>
            </div>

            <div className="mb-6 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
              <p className="text-sm text-blue-800 dark:text-blue-300">
                <span className="font-bold">💡 Lưu ý:</span> Bạn đang thanh toán dưới tư cách khách. Không cần đăng nhập.
              </p>
            </div>

            {/* Items table */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">shopping_bag</span>
                <h2 className="text-lg font-bold">Kiểm Tra Sản Phẩm</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800/50">
                    <tr>
                      <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500 tracking-wider">Sản Phẩm</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500 tracking-wider text-center">Số Lượng</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500 tracking-wider text-right">Đơn Giá</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500 tracking-wider text-right">Thành Tiền</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {items.map((item, index) => (
                      <tr key={`${item.productId}-${item.size}-${index}`}>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-4">
                            <div className="size-16 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0 flex items-center justify-center">
                              <span className="material-symbols-outlined text-slate-400">coffee</span>
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 dark:text-slate-100">
                                {item.title || `Sản phẩm ${item.productId}`}
                              </p>
                              <p className="text-sm text-slate-500">{item.size || "Kích cỡ mặc định"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-center text-slate-600 dark:text-slate-400">{item.quantity}</td>
                        <td className="px-6 py-5 text-right font-medium text-slate-600 dark:text-slate-400">{formatVND(item.price)}</td>
                        <td className="px-6 py-5 text-right font-bold text-slate-900 dark:text-slate-100">
                          {formatVND(item.price * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Guest info banner */}
            <div className="mt-8 p-6 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="bg-amber-500/20 p-3 rounded-full text-amber-600 dark:text-amber-500">
                  <span className="material-symbols-outlined">person</span>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">Checkout Nhanh</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Thanh toán nhanh chóng, không cần tạo tài khoản.
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate('/login')}
                className="px-4 py-2 text-sm font-semibold text-amber-700 dark:text-amber-500 hover:text-amber-900 dark:hover:text-amber-400 transition-colors"
              >
                Đăng nhập để nhận ưu đãi →
              </button>
            </div>
          </div>

          {/* ── Right column – Order Summary ── */}
          <aside className="w-full lg:w-[400px] lg:sticky lg:top-10">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
              <div className="p-6 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-xl font-bold">Tóm Tắt Đơn Hàng</h2>
              </div>

              <div className="p-6 space-y-6">

                {/* Calculations */}
                <div className="space-y-3">
                  <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                    <span>Tạm tính</span>
                    <span>{formatVND(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                    <span>Thuế ước tính</span>
                    <span>{formatVND(estimatedTax)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                    <span>Vận chuyển</span>
                    <span className="text-primary font-bold uppercase text-[10px]">Miễn phí</span>
                  </div>
                  <div className="pt-4 mt-2 border-t border-slate-200 dark:border-slate-800">
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase">Tổng Thanh Toán</p>
                        <p className="text-3xl font-black text-slate-900 dark:text-white">{formatVND(totalAmount)}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <hr className="border-slate-100 dark:border-slate-800" />

                {/* Info note */}
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-bold">Lưu ý:</span> Với tư cách khách, bạn không thể sử dụng mã giảm giá hoặc điểm thưởng.
                    Đăng nhập để nhận nhiều ưu đãi hơn!
                  </p>
                </div>

                {/* CTA */}
                <div className="space-y-4 pt-2">
                  <button
                    onClick={handlePay}
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-4 bg-[#0df259] text-slate-900 font-black rounded-xl hover:shadow-[0_0_20px_rgba(13,242,89,0.3)] transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed border-0"
                  >
                    {loading ? (
                      <>
                        <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        <span>Đang xử lý...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined">payment</span>
                        Thanh toán ngay
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => navigate(-1)}
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-3 border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined">arrow_back</span>
                    Quay lại
                  </button>
                  <div className="flex items-center justify-center gap-4 grayscale opacity-50">
                    <span className="material-symbols-outlined text-2xl">credit_card</span>
                    <span className="material-symbols-outlined text-2xl">account_balance_wallet</span>
                    <span className="material-symbols-outlined text-2xl">payments</span>
                  </div>
                  <p className="text-[10px] text-center text-slate-400 font-medium">
                    Khi đặt hàng, bạn đồng ý với{' '}
                    <a className="underline" href="#">Điều khoản dịch vụ</a> và{' '}
                    <a className="underline" href="#">Chính sách bảo mật</a>{' '}
                    của chúng tôi. Thanh toán được mã hoá SSL 256-bit.
                  </p>
                </div>
              </div>
            </div>

            {/* Trust badges */}
            <div className="mt-6 flex items-center justify-center gap-6 px-4">
              <div className="flex items-center gap-1.5 text-slate-400">
                <span className="material-symbols-outlined text-lg">verified_user</span>
                <span className="text-[10px] font-bold uppercase">Thanh Toán Bảo Mật</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <span className="material-symbols-outlined text-lg">local_shipping</span>
                <span className="text-[10px] font-bold uppercase">Giao Hàng Nhanh</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <span className="material-symbols-outlined text-lg">assignment_return</span>
                <span className="text-[10px] font-bold uppercase">Đổi Trả Dễ Dàng</span>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-10 py-6 mt-auto">
        <div className="mx-auto max-w-screen-2xl flex flex-col md:flex-row items-center justify-between gap-4 text-slate-500 text-xs">
          <div className="flex items-center gap-4">
            <span>© 2024 ShopEase Inc. Bảo lưu mọi quyền.</span>
            <a className="hover:text-primary" href="#">Hỗ trợ</a>
            <a className="hover:text-primary" href="#">Theo dõi đơn hàng</a>
          </div>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">shield</span>
              An toàn &amp; Bảo mật
            </span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">language</span>
              Tiếng Việt
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
