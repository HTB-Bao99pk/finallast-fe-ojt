import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import invoiceService from "../services/InvoiceService";
import type { Invoice } from "../types/Invoice";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navState = (location.state || {}) as {
    invoiceId?: string;
    orderNumber?: string;
    total?: number;
    orderedAt?: string;
    paymentMethod?: string;
  };

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const invoiceId = navState.invoiceId;
    if (!invoiceId) return;

    let cancelled = false;
    setIsLoading(true);

    invoiceService
      .getInvoice(String(invoiceId))
      .then((data) => {
        if (!cancelled) setInvoice(data);
      })
      .catch((e) => {
        if (import.meta.env.DEV) {
          console.warn("[PaymentSuccess] Failed to load invoice:", e);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [navState.invoiceId]);

  const orderNumber = invoice?.code || invoice?.id || navState.orderNumber || "-";

  const orderDateLabel = useMemo(() => {
    const raw =
      invoice?.paidAt ||
      invoice?.updatedAt ||
      invoice?.createdAt ||
      invoice?.issuedAt ||
      navState.orderedAt;

    const toDate = (v: unknown) => {
      if (v == null) return null;
      if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v;
      if (typeof v === "number") {
        const d = new Date(v);
        return Number.isNaN(d.getTime()) ? null : d;
      }
      if (typeof v === "string") {
        const s = v.trim();
        if (!s) return null;
        if (/^\d+$/.test(s)) {
          const n = Number(s);
          // Heuristic: 10 digits => seconds, otherwise ms
          const ms = s.length <= 10 ? n * 1000 : n;
          const d = new Date(ms);
          return Number.isNaN(d.getTime()) ? null : d;
        }
        const d = new Date(s);
        return Number.isNaN(d.getTime()) ? null : d;
      }
      return null;
    };

    const d = toDate(raw);
    if (!d) return "";

    return new Intl.DateTimeFormat("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  }, [invoice?.paidAt, invoice?.updatedAt, invoice?.createdAt, invoice?.issuedAt, navState.orderedAt]);

  const totalPaid = Number(invoice?.totalAmount ?? navState.total ?? 0);
  const formatVND = (n: number) =>
    (Number.isFinite(n) ? n : 0).toLocaleString("vi-VN");

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-display flex flex-col text-slate-900 dark:text-slate-100">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <span
              className="material-symbols-outlined text-3xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              shopping_cart
            </span>
            <span className="text-xl font-bold tracking-tight">Thanh toán</span>
          </div>
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            <span className="material-symbols-outlined text-base">help_outline</span>
            Hỗ trợ
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-start justify-center py-10 px-4 sm:px-6">
        <div className="w-full max-w-lg animate-fade-up">
          {/* Status card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-8 text-center">
            {/* Icon */}
            <div className="relative inline-flex items-center justify-center mb-6">
              <span
                className="absolute inline-block w-24 h-24 rounded-full bg-green-100 dark:bg-green-900/30 animate-ping-slow"
                aria-hidden="true"
              />
              <span
                className="material-symbols-outlined text-green-500 text-7xl relative z-10"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
            </div>

            <h1 className="text-2xl font-bold mb-2">Thanh toán thành công</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
              Cảm ơn bạn đã mua hàng. Đơn hàng đang được xử lý.
            </p>

            {/* Order summary */}
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 mb-6 text-left border border-slate-100 dark:border-slate-700/50">
              <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-200 dark:border-slate-700">
                <span className="text-sm text-slate-500 dark:text-slate-400">Mã đơn hàng</span>
                <span className="text-sm font-bold">{orderNumber}</span>
              </div>
              <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-200 dark:border-slate-700">
                <span className="text-sm text-slate-500 dark:text-slate-400">Ngày đặt</span>
                <span className="text-sm font-medium">
                  {isLoading ? "Đang tải..." : orderDateLabel || "-"}
                </span>
              </div>
              <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-200 dark:border-slate-700">
                <span className="text-sm text-slate-500 dark:text-slate-400">Tổng thanh toán</span>
                <span className="text-sm font-bold text-green-600 dark:text-green-400">
                  {formatVND(totalPaid)} VND
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500 dark:text-slate-400">Trạng thái</span>
                <span className="inline-flex items-center gap-1 text-xs font-medium bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 px-2.5 py-1 rounded-full">
                  <span
                    className="material-symbols-outlined text-xs"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    check
                  </span>
                  Thành công
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <button
                onClick={() => navigate("/customer/portal/my-orders")}
                className="flex-1 flex items-center justify-center gap-2 bg-primary text-white text-sm font-semibold py-3 px-5 rounded-xl hover:bg-primary/90 transition-colors"
              >
                <span className="material-symbols-outlined text-base">receipt_long</span>
                Xem Đơn Hàng
              </button>
              <button
                onClick={() => navigate("/customer")}
                className="flex-1 flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-semibold py-3 px-5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                <span className="material-symbols-outlined text-base">storefront</span>
                Tiếp Tục Mua Sắm
              </button>
            </div>

            {/* Back link */}
            {/* <button
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              <span className="material-symbols-outlined text-base">arrow_back</span>
              Quay về trang chủ
            </button> */}
          </div>

          {/* Footer trust badge */}
          <div className="mt-6 flex items-center justify-center gap-4 text-xs text-slate-400 dark:text-slate-500">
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

export default PaymentSuccess;

