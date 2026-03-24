import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const CART_STORAGE_KEY = "customer_cart";

const readCustomerCart = () => {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(CART_STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

const cartTotal = (items) =>
  items.reduce((sum, item) => sum + (item.price ?? 0) * (item.quantity ?? 0), 0);

export default function CustomerCartPage() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState(() => readCustomerCart());

  useEffect(() => {
    const handleStorage = () => setCartItems(readCustomerCart());
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const handleCheckout = () => {
    const payload = encodeURIComponent(JSON.stringify(readCustomerCart()));
    navigate(`/checkout?items=${payload}`);
  };

  return (
    <section className="min-h-[70vh] max-w-5xl mx-auto px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-amber-600">Customer cart</p>
        <h1 className="text-3xl font-bold text-gray-900">Giỏ hàng khách hàng</h1>
        <p className="text-sm text-gray-500">
          Bạn đang duyệt đơn hàng dưới tư cách khách, chưa cần đăng nhập. Dữ liệu lưu trong bộ nhớ trình duyệt.
        </p>
      </header>

      {cartItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white/70 p-8 text-center text-sm text-gray-500">
          Không tìm thấy món nào trong giỏ hàng. Vui lòng chọn sản phẩm từ trang chủ.
        </div>
      ) : (
        <div className="space-y-4">
          {cartItems.map((item) => (
            <div key={`${item.productId}-${item.size}`} className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
              <div>
                <p className="font-semibold text-gray-900">{item.title}</p>
                <p className="text-xs text-gray-500">
                  {item.size ?? "Kích cỡ mặc định"} · {item.quantity ?? 1}x
                </p>
              </div>
              <span className="text-sm font-semibold text-gray-900">
                {(item.price * (item.quantity ?? 1)).toLocaleString("vi-VN")}đ
              </span>
            </div>
          ))}
          <div className="flex items-center justify-between rounded-2xl bg-amber-50 px-4 py-3 text-sm font-semibold text-gray-900">
            <span>Tổng</span>
            <span>{cartTotal(cartItems).toLocaleString("vi-VN")}đ</span>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleCheckout}
              className="rounded-2xl bg-amber-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-amber-700 transition"
            >
              Giao đến thanh toán
            </button>
            <button
              onClick={() => navigate("/")}
              className="rounded-2xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
            >
              Trở lại sản phẩm
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
