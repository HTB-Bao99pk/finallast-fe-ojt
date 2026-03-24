import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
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

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);

export default function GuestCheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const items = useMemo(() => {
    const parsed = parseQuery(params);
    if (parsed.length) return parsed;
    return readCart();
  }, [params]);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const [loading, setLoading] = useState(false);

  const handlePay = async () => {
    setLoading(true);
    try {
      const { data } = await invoiceService.postCreateInvoice({
        customerId: "guest",
        items,
      });
      const invoiceId = data?.invoiceId ?? data;
      await invoiceService.postCheckout({ invoiceId });
      const payUrl = await PaymentService.postPayment({ invoiceId });
      if (payUrl) {
        window.location.href = payUrl as unknown as string;
      }
      clearCart();
    } catch (error) {
      console.error("Guest checkout failed", error);
    } finally {
      setLoading(false);
    }
  };

  if (!items.length) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center text-gray-500">
          <p className="text-lg font-semibold">Không có sản phẩm trong đơn</p>
          <p>Mời chọn món để thực hiện thanh toán.</p>
          <Button className="mt-4" onClick={() => navigate("/")}>
            Về trang chủ
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl gap-8 px-4 py-10 md:flex">
      <div className="space-y-6 flex-1">
        <div className="space-y-2 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
            Guest checkout
          </p>
          <h1 className="text-3xl font-bold text-gray-900">Thanh toán cho khách</h1>
          <p className="text-sm text-gray-500">
            Bạn đang duyệt đơn dưới tư cách khách, không cần đăng nhập.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.size}`}
              className="flex flex-col gap-2 rounded-xl border border-gray-100 p-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-lg font-semibold text-gray-900">
                    {item.title || `Sản phẩm ${item.productId}`}
                  </p>
                  <p className="text-xs text-gray-500">{item.size || "Kích cỡ mặc định"}</p>
                </div>
                <div className="text-right text-gray-500">
                  <p className="text-sm font-semibold">
                    x{item.quantity} • {formatCurrency(item.price)}
                  </p>
                  <p className="text-xs">Supplier {item.supplierId}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">Tổng cho mục này</span>
                <span className="text-base font-semibold text-gray-900">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between text-lg font-semibold text-gray-900">
            <span>Tổng đơn</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button variant="outline" className="flex-1" onClick={() => navigate(-1)}>
            ← Quay lại sản phẩm
          </Button>
          <Button
            className="flex-1"
            onClick={handlePay}
            disabled={loading}
          >
            {loading ? "Đang xử lý..." : "Thanh toán ngay"}
          </Button>
        </div>
      </div>

      <aside className="w-full max-w-sm">
        <div className="rounded-2xl border border-gray-200 bg-gradient-to-br from-amber-50 to-orange-50 p-6 shadow-inner">
          <p className="text-sm font-semibold text-amber-700">Tư vấn khách</p>
          <p className="mt-2 text-sm text-gray-700">
            Cần hỗ trợ? Liên hệ hotline <strong>1900-888</strong> hoặc chat trực tiếp.
          </p>
          <div className="mt-4 space-y-3 text-sm text-gray-600">
            <p>• Miễn phí giao hàng khu vực trung tâm.</p>
            <p>• Giao từ 30-45 phút kể từ lúc xác nhận.</p>
            <p>• Hóa đơn tự động được gửi qua email.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
