import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import invoiceService from '../../services/InvoiceService';
import PaymentService from '../../services/PaymentService';
import type { InvoiceDetail } from '../../types/Invoice';

type ManagerCheckoutLocationState = {
  invoiceId?: number;
};

const ManagerCheckout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as ManagerCheckoutLocationState | null;
  const invoiceIdFromState = locationState?.invoiceId;
  const invoiceIdQueryValue = new URLSearchParams(location.search).get('invoiceId');
  const invoiceIdFromQuery = invoiceIdQueryValue ? Number(invoiceIdQueryValue) : NaN;
  const invoiceId =
    typeof invoiceIdFromState === 'number' &&
    Number.isFinite(invoiceIdFromState) &&
    invoiceIdFromState > 0
      ? invoiceIdFromState
      : Number.isFinite(invoiceIdFromQuery) && invoiceIdFromQuery > 0
        ? invoiceIdFromQuery
        : null;

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [usePoints, setUsePoints] = useState(false);
  const [loyaltyPointsToUse, setLoyaltyPointsToUse] = useState(500);
  const [isOrdering, setIsOrdering] = useState(false);
  const [isCashOrdering, setIsCashOrdering] = useState(false);
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [qrError, setQrError] = useState('');
  const [isScanning, setIsScanning] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [invoiceError, setInvoiceError] = useState('');

  const availableCoupons = [
    { id: 1, code: 'SUMMER24', discount: 10, discountLabel: '10%', description: 'Khuyến Mãi Hè 2024' },
    { id: 2, code: 'WELCOME10', discount: 10, discountLabel: '10%', description: 'Giảm Giá Thành Viên Mới' },
    { id: 3, code: 'GOLD15', discount: 15, discountLabel: '15%', description: 'Ưu Đãi Độc Quyền Hội Viên Vàng' },
    { id: 4, code: 'FLASH20', discount: 20, discountLabel: '20%', description: 'Flash Sale - Giới Hạn' },
    { id: 5, code: 'FREESHIP', discount: 0, discountLabel: 'Miễn ship', description: 'Mã Miễn Phí Vận Chuyển' },
  ];

  const vndPerPoint = 250;

  const formatVND = (amount: number) => amount.toLocaleString('vi-VN');

  // Dữ liệu lấy từ API
  const cartItems = invoice?.items ?? [];
  const loyaltyPoints = invoice?.availablePoints ?? 0;
  const subtotal = invoice?.subtotal ?? 0;
  const couponDiscount = invoice?.discountAmount ?? 0;
  const loyaltyDiscount = usePoints ? (invoice?.loyaltyDiscount ?? 0) : 0;
  const estimatedTax = invoice?.tax ?? 0;
  const totalAmount = invoice?.totalAmount ?? 0;
  const appliedCouponData = availableCoupons.find((c) => c.code === appliedCoupon);

  const fetchInvoice = async () => {
    if (!invoiceId) {
      setInvoice(null);
      setInvoiceError(
        'Chua co invoiceId. Hay mo checkout tu don hang hoac dung duong dan /manager/checkout?invoiceId=<id>.'
      );
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setInvoiceError('');

    try {
      const data = await invoiceService.getInvoice(invoiceId);
      setInvoice(data);
      if (data.appliedCouponCode) setAppliedCoupon(data.appliedCouponCode);
    } catch (error) {
      const status = (error as { response?: { status?: number } })?.response?.status;
      if (status === 404) {
        setInvoiceError(`Khong tim thay hoa don #${invoiceId}. Vui long kiem tra lai invoiceId.`);
      } else {
        setInvoiceError('Khong the tai du lieu checkout. Vui long thu lai.');
      }
      console.error('Loi tai hoa don:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoice();
  }, [invoiceId]);

  const startCamera = async () => {
    setQrError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsScanning(true);
    } catch {
      setQrError('Không thể truy cập camera. Vui lòng nhập mã thủ công bên dưới.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  };

  const handleOpenQrScanner = () => {
    setShowQrScanner(true);
  };

  const handleCloseQrScanner = () => {
    stopCamera();
    setShowQrScanner(false);
    setQrError('');
  };

  useEffect(() => {
    if (showQrScanner) {
      startCamera();
    }
    return () => {
      if (!showQrScanner) stopCamera();
    };
  }, [showQrScanner]);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => stopCamera();
  }, []);

  const handleApplyQrCode = async (code: string) => {
    if (!invoiceId) {
      setQrError('Thieu invoiceId nen khong the ap dung coupon.');
      return;
    }

    const upperCode = code.trim().toUpperCase();
    if (!upperCode) return;
    const matched = availableCoupons.find((c) => c.code === upperCode);
    if (!matched) {
      setQrError(`Mã "${upperCode}" không hợp lệ hoặc không tồn tại.`);
      return;
    }
    try {
      await invoiceService.postCoupon(invoiceId, upperCode);
      await fetchInvoice();
      setAppliedCoupon(upperCode);
      handleCloseQrScanner();
    } catch (error) {
      console.error('Lỗi áp dụng mã từ QR:', error);
      setQrError('Lỗi khi áp dụng mã. Vui lòng thử lại.');
    }
  };

  const handlePlaceOrder = async () => {
    if (!invoiceId) {
      setInvoiceError('Thieu invoiceId nen khong the thanh toan.');
      return;
    }

    setIsOrdering(true);
    try {
      await invoiceService.postCheckout({ invoiceId });
      const payUrl = await PaymentService.postPayment({ invoiceId });
      if (payUrl) {
        window.location.href = payUrl as unknown as string;
      } else {
        navigate('/payment-success');
      }
    } catch (error) {
      console.error('Lỗi thanh toán:', error);
      setIsOrdering(false);
    }
  };

  const handleCashPayment = async () => {
    if (!invoiceId) {
      setInvoiceError('Thieu invoiceId nen khong the thanh toan.');
      return;
    }

    setIsCashOrdering(true);
    try {
      await invoiceService.postCheckout({ invoiceId });
      navigate('/payment-success');
    } catch (error) {
      console.error('Lỗi thanh toán tiền mặt:', error);
      setIsCashOrdering(false);
    }
  };

  const handleApplyCoupon = async () => {
    if (!invoiceId) {
      setInvoiceError('Thieu invoiceId nen khong the ap dung coupon.');
      return;
    }

    if (!couponCode.trim()) return;
    const upperCode = couponCode.toUpperCase();
    const matched = availableCoupons.find((c) => c.code === upperCode);
    if (!matched) return;
    try {
      await invoiceService.postCoupon(invoiceId, upperCode);
      await fetchInvoice();
      setAppliedCoupon(upperCode);
      setCouponCode('');
    } catch (error) {
      console.error('Lỗi áp dụng mã giảm giá:', error);
    }
  };

  const handleTogglePoints = async (checked: boolean) => {
    if (!invoiceId) {
      setInvoiceError('Thieu invoiceId nen khong the doi diem.');
      return;
    }

    if (checked) {
      try {
        await invoiceService.postPoint({ invoiceId, points: loyaltyPointsToUse });
        await fetchInvoice();
        setUsePoints(true);
      } catch (error) {
        console.error('Lỗi áp dụng điểm thưởng:', error);
      }
    } else {
      setUsePoints(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 antialiased">

      {/* ── QR Scanner Modal ── */}
      {showQrScanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden">
            {/* Modal header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">qr_code_scanner</span>
                <h3 className="font-bold text-slate-900 dark:text-slate-100">Quét Mã QR Coupon</h3>
              </div>
              <button
                type="button"
                onClick={handleCloseQrScanner}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors border-0 bg-transparent p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Camera viewfinder */}
            <div className="relative bg-black aspect-square w-full overflow-hidden">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {/* Scanning overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {/* Corner markers */}
                <div className="relative w-48 h-48">
                  <span className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-lg" />
                  <span className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-lg" />
                  <span className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-lg" />
                  <span className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-lg" />
                  {/* Scanning line */}
                  {isScanning && (
                    <div
                      className="absolute left-2 right-2 h-0.5 bg-primary shadow-[0_0_8px_rgba(13,242,89,0.8)]"
                      style={{ animation: 'scanLine 2s linear infinite' }}
                    />
                  )}
                </div>
              </div>
              {/* No camera fallback */}
              {!isScanning && !qrError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-400">
                  <span className="material-symbols-outlined text-5xl">videocam_off</span>
                  <span className="text-xs font-medium">Đang khởi động camera...</span>
                </div>
              )}
            </div>

            {/* Bottom area */}
            <div className="px-5 py-4 space-y-3">
              {qrError && (
                <div className="flex items-start gap-2 text-xs text-red-500 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2">
                  <span className="material-symbols-outlined text-sm shrink-0 mt-0.5">error</span>
                  <span>{qrError}</span>
                </div>
              )}
              <p className="text-xs text-slate-500 text-center">
                Đưa mã QR vào khung hình để quét tự động, hoặc nhập thủ công bên dưới.
              </p>
              {/* Manual fallback input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Nhập mã từ QR..."
                  className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleApplyQrCode((e.target as HTMLInputElement).value);
                  }}
                  onChange={() => setQrError('')}
                />
                <button
                  type="button"
                  onClick={(e) => {
                    const input = (e.currentTarget.previousElementSibling as HTMLInputElement);
                    handleApplyQrCode(input.value);
                  }}
                  className="px-4 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-bold rounded-lg hover:bg-slate-700 dark:hover:bg-white transition-colors border-0"
                >
                  Áp dụng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* scan line keyframe injected inline */}
      <style>{`
        @keyframes scanLine {
          0%   { top: 8px; }
          50%  { top: calc(100% - 8px); }
          100% { top: 8px; }
        }
      `}</style>

      {/* ── Header ── */}
      <header className="flex items-center justify-between whitespace-nowrap border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-10 py-3">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-4 text-slate-900 dark:text-slate-100">
            <div className="size-8 text-primary">
              <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M24 45.8096C19.6865 45.8096 15.4698 44.5305 11.8832 42.134C8.29667 39.7376 5.50128 36.3314 3.85056 32.3462C2.19985 28.361 1.76794 23.9758 2.60947 19.7452C3.451 15.5145 5.52816 11.6284 8.57829 8.5783C11.6284 5.52817 15.5145 3.45101 19.7452 2.60948C23.9758 1.76795 28.361 2.19986 32.3462 3.85057C36.3314 5.50129 39.7376 8.29668 42.134 11.8833C44.5305 15.4698 45.8096 19.6865 45.8096 24L24 24L24 45.8096Z"
                  fill="currentColor"
                />
              </svg>
            </div>
            <h2 className="text-xl font-bold leading-tight tracking-[-0.015em]">ShopEase</h2>
          </div>
          <label className="hidden md:flex flex-col min-w-40 h-10 max-w-64">
            <div className="flex w-full flex-1 items-stretch rounded-lg h-full">
              <div className="text-slate-500 flex border-none bg-slate-100 dark:bg-slate-800 items-center justify-center pl-4 rounded-l-lg">
                <span className="material-symbols-outlined">search</span>
              </div>
              <input
                className="flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-slate-900 dark:text-slate-100 focus:outline-none border-none bg-slate-100 dark:bg-slate-800 placeholder:text-slate-500 px-4 text-sm font-normal"
                placeholder="Tìm kiếm sản phẩm..."
              />
            </div>
          </label>
        </div>
        <div className="flex flex-1 justify-end gap-8">
          <nav className="flex items-center gap-9">
            <a className="text-sm font-medium leading-normal hover:text-primary transition-colors" href="#">Trang chủ</a>
            <a className="text-sm font-medium leading-normal hover:text-primary transition-colors" href="#">Danh mục</a>
            <a className="text-sm font-medium leading-normal hover:text-primary transition-colors" href="#">Khuyến mãi</a>
          </nav>
          <div className="flex gap-2">
            <button className="flex items-center justify-center rounded-lg h-10 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border-0">
              <span className="material-symbols-outlined">shopping_cart</span>
            </button>
            <button className="flex items-center justify-center rounded-lg h-10 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border-0">
              <span className="material-symbols-outlined">person</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col px-10 py-10">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-8">
          <a className="text-slate-500 text-sm font-medium hover:text-primary" href="#">Trang chủ</a>
          <span className="material-symbols-outlined text-sm text-slate-400">chevron_right</span>
          <a className="text-slate-500 text-sm font-medium hover:text-primary" href="#">Giỏ hàng</a>
          <span className="material-symbols-outlined text-sm text-slate-400">chevron_right</span>
          <span className="text-slate-900 dark:text-white text-sm font-semibold">Admin Thanh toán</span>
        </div>

        {invoiceError && (
          <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-200">
            {invoiceError}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-10 items-start">

          {/* ── Left column ── */}
          <div className="flex-1 w-full">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-black tracking-tight">Admin Checkout</h1>
              <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full uppercase tracking-wider">
                Mã đơn hàng: #SHP-8291
              </span>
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
                    {isLoading ? (
                      <tr>
                        <td colSpan={4} className="px-6 py-10 text-center text-slate-400">
                          <svg className="w-6 h-6 animate-spin mx-auto" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                          </svg>
                        </td>
                      </tr>
                    ) : cartItems.map((item) => (
                      <tr key={item.id}>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-4">
                            <div
                              className="size-16 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0 bg-cover bg-center"
                              style={{ backgroundImage: `url('${item.image}')` }}
                            />
                            <div>
                              <p className="font-bold text-slate-900 dark:text-slate-100">{item.name}</p>
                              <p className="text-sm text-slate-500">{item.description}</p>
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

            {/* Loyalty banner */}
            <div className="mt-8 p-6 rounded-xl bg-primary/10 border border-primary/20 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="bg-primary/20 p-3 rounded-full text-primary">
                  <span className="material-symbols-outlined">military_tech</span>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">Ưu Đãi Hội Viên</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Bạn đang ở hạng Vàng. Dùng điểm thưởng để tiết kiệm ngay.
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-2xl font-black text-slate-900 dark:text-white">{loyaltyPoints.toLocaleString()}</span>
                <span className="text-xs font-bold text-primary uppercase">Điểm Khả Dụng</span>
              </div>
            </div>
          </div>

          {/* ── Right column – Order Summary ── */}
          <aside className="w-full lg:w-[400px] lg:sticky lg:top-10">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
              <div className="p-6 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-xl font-bold">Tóm Tắt Đơn Hàng</h2>
              </div>

              <div className="p-6 space-y-6">

                {/* Coupon Code with QR scanner */}
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Mã Giảm Giá</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                      placeholder="Nhập mã giảm giá"
                      className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      className="px-4 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-bold rounded-lg hover:bg-slate-700 dark:hover:bg-white transition-colors whitespace-nowrap border-0"
                    >
                      Áp dụng
                    </button>
                  </div>

                  {/* QR scan button */}
                  <button
                    type="button"
                    onClick={handleOpenQrScanner}
                    className="w-full flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-primary hover:text-primary rounded-lg transition-all bg-transparent"
                  >
                    <span className="material-symbols-outlined text-xl leading-none">qr_code_scanner</span>
                    <span className="text-sm font-bold">Quét QR</span>
                  </button>

                  {appliedCoupon && (
                    <div className="flex items-center gap-1.5 text-xs text-primary font-medium">
                      <span className="material-symbols-outlined text-sm">verified</span>
                      <span>{appliedCoupon} đã áp dụng!</span>
                    </div>
                  )}
                </div>

                <hr className="border-slate-100 dark:border-slate-800" />

                {/* Loyalty Points */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-xl">stars</span>
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Đổi Điểm Thưởng</span>
                    </div>
                    <span className="text-xs font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-slate-600 dark:text-slate-300">
                      500 điểm = 125.000
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="range"
                      min={0}
                      max={loyaltyPoints}
                      step={50}
                      value={loyaltyPointsToUse}
                      onChange={(e) => setLoyaltyPointsToUse(Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                    <div className="flex justify-between mt-2 text-[10px] font-bold text-slate-500 uppercase">
                      <span>0 điểm</span>
                      <span>Dùng {loyaltyPointsToUse} điểm</span>
                      <span>{loyaltyPoints.toLocaleString()} điểm</span>
                    </div>
                  </div>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={usePoints}
                        onChange={(e) => handleTogglePoints(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-slate-200 dark:bg-slate-700 rounded-full peer peer-focus:outline-none peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary" />
                    </div>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 group-hover:text-primary transition-colors">
                      Dùng {formatVND(loyaltyPointsToUse * vndPerPoint)} giảm từ điểm thưởng
                    </span>
                  </label>
                </div>

                <hr className="border-slate-100 dark:border-slate-800" />

                {/* Calculations */}
                <div className="space-y-3">
                  <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                    <span>Tạm tính</span>
                    <span>{formatVND(subtotal)}</span>
                  </div>
                  {appliedCouponData && (
                    <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                      <span>Giảm giá (Mã {appliedCoupon})</span>
                      <span className="text-red-500 font-medium">-{formatVND(couponDiscount)}</span>
                    </div>
                  )}
                  {usePoints && (
                    <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                      <span>Giảm từ điểm thưởng</span>
                      <span className="text-red-500 font-medium">-{formatVND(loyaltyDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                    <span>Thuế ước tính</span>
                    <span>{formatVND(estimatedTax)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                    <span>Vận chuyển</span>
                    <span className="text-primary font-bold uppercase text-[10px]">Miễn phí</span>
                  </div>
                  <div className="pt-4 mt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between items-end">
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">Tổng Thanh Toán</p>
                      <p className="text-3xl font-black text-slate-900 dark:text-white">{formatVND(totalAmount)}</p>
                    </div>
                    {(couponDiscount + loyaltyDiscount) > 0 && (
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-primary uppercase">
                          Bạn tiết kiệm được {formatVND(couponDiscount + loyaltyDiscount)}!
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* CTA */}
                <div className="space-y-4 pt-2">
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={handleCashPayment}
                      disabled={isCashOrdering || isOrdering || isLoading || !invoiceId || !invoice}
                      className="w-full flex items-center justify-center gap-2 py-4 bg-[#0df259] text-slate-900 font-black rounded-xl hover:shadow-[0_0_20px_rgba(13,242,89,0.3)] transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed border-0"
                    >
                      {isCashOrdering ? (
                        <>
                          <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                          </svg>
                          <span>Đang xử lý...</span>
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined">payments</span>
                          Thanh toán tiền mặt
                        </>
                      )}
                    </button>
                    <button
                      onClick={handlePlaceOrder}
                      disabled={isOrdering || isCashOrdering || isLoading || !invoiceId || !invoice}
                      className="w-full flex items-center justify-center gap-2 py-4 bg-[#0df259] text-slate-900 font-black rounded-xl hover:shadow-[0_0_20px_rgba(13,242,89,0.3)] transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed border-0"
                    >
                      {isOrdering ? (
                        <>
                          <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                          </svg>
                          <span>Đang xử lý...</span>
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined">account_balance</span>
                          Thanh toán chuyển khoản
                        </>
                      )}
                    </button>
                  </div>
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
        <div className="mx-auto max-w-[1280px] flex flex-col md:flex-row items-center justify-between gap-4 text-slate-500 text-xs">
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
};

export default ManagerCheckout;
