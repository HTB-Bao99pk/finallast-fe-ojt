import { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import invoiceService from "../../../services/InvoiceService";
import MomoService from "../../../services/MomoService";
import CartService from "../../../services/CartService";
import couponService from "../../../services/couponService";
import pointsBalanceService from "../../../services/PointsBalanceService";
import { getProductById } from "../../../services/productService";
import type { Invoice } from "../../../types/Invoice";
import type { CouponResponse } from "../../../types/coupon";
import {
  extractUserId,
  getStoredToken,
  clearAuthStorage,
} from "../../../utils/authHelpers";

const PRODUCT_CATALOG_STORAGE_KEY = "productCatalog_v1";

type ProductCatalogEntry = { id: string; name: string };

const readProductCatalogMap = (): Record<string, string> => {
  try {
    const raw = localStorage.getItem(PRODUCT_CATALOG_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return {};

    const map: Record<string, string> = {};
    for (const entry of parsed as any[]) {
      const id = entry?.id;
      const name = entry?.name;
      if (id && name) {
        map[String(id)] = String(name);
      }
    }
    return map;
  } catch {
    return {};
  }
};

const writeProductCatalogMap = (map: Record<string, string>) => {
  try {
    const entries: ProductCatalogEntry[] = Object.entries(map)
      .filter(([id, name]) => id && name)
      .map(([id, name]) => ({ id, name }));
    localStorage.setItem(PRODUCT_CATALOG_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // ignore storage errors
  }
};

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  // Get invoiceId or create if coming from cart
  const [invoiceId, setInvoiceId] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [usePoints, setUsePoints] = useState(false);
  const [loyaltyPointsToUse, setLoyaltyPointsToUse] = useState(0);
  const [showCouponDropdown, setShowCouponDropdown] = useState(false);
  const [isOrdering, setIsOrdering] = useState(false);
  const [isCashOrdering, setIsCashOrdering] = useState(false);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingInvoice, setIsCreatingInvoice] = useState(false);

  // Real coupon + loyalty points from APIs
  const [availableCoupons, setAvailableCoupons] = useState<CouponResponse[]>([]);
  const [isLoadingCoupons, setIsLoadingCoupons] = useState(false);
  const [loyaltyPoints, setLoyaltyPoints] = useState<number>(0);
  const [loyaltyTierName, setLoyaltyTierName] = useState<string>("");
  const [isLoadingPoints, setIsLoadingPoints] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const [productNameById, setProductNameById] = useState<Record<string, string>>({});
  const productNameByIdRef = useRef<Record<string, string>>({});

  useEffect(() => {
    productNameByIdRef.current = productNameById;
  }, [productNameById]);

  // Memoize userId to prevent unnecessary recalculations
  const userId = useMemo(() => extractUserId(user), [user]);

  // Memoize auth checks
  const hasValidToken = useMemo(() => !!getStoredToken(), []);
  const shouldShowLoginPrompt = !isAuthenticated && !hasValidToken && !userId;

  const toPositiveInt = (value: unknown): number | null => {
    const num = typeof value === "number" ? value : Number(String(value ?? "").trim());
    return Number.isFinite(num) && num > 0 ? Math.floor(num) : null;
  };

  const getStoredUserObject = (): any | null => {
    const raw = localStorage.getItem("user") || sessionStorage.getItem("user");
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  const extractFranchiseId = (): string | null => {
    const stored = getStoredUserObject();
    const candidates = [
      invoice?.franchiseId,
      (user as any)?.franchiseId,
      (user as any)?.raw?.franchiseId,
      (user as any)?.raw?.user?.franchiseId,
      (stored as any)?.franchiseId,
      (stored as any)?.raw?.franchiseId,
      (stored as any)?.raw?.data?.franchiseId,
      (stored as any)?.raw?.user?.franchiseId,
    ];
    for (const c of candidates) {
      if (c === undefined || c === null) continue;
      const s = String(c).trim();
      if (s) return s;
    }
    return null;
  };

  const extractCustomerNumericId = (): number | null => {
    const stored = getStoredUserObject();
    const candidates = [
      (user as any)?.id,
      (user as any)?.staffId,
      (user as any)?.raw?.id,
      (user as any)?.raw?.userId,
      (user as any)?.raw?.user?.id,
      (user as any)?.raw?.user?.userId,
      (user as any)?.raw?.data?.userId,
      (stored as any)?.id,
      (stored as any)?.staffId,
      (stored as any)?.userId,
      (stored as any)?.raw?.id,
      (stored as any)?.raw?.userId,
      (stored as any)?.raw?.user?.id,
      (stored as any)?.raw?.data?.userId,
      invoice?.customerId,
    ];
    for (const c of candidates) {
      const num = toPositiveInt(c);
      if (num) return num;
    }
    return null;
  };

  const getCouponDiscountLabel = (coupon: CouponResponse): string => {
    const type = String(coupon?.discountType || "").toUpperCase();
    const value = Number(coupon?.discountValue || 0);
    if (type.includes("PERCENT")) return `${value}%`;
    if (type.includes("FIX")) return `${formatVND(value)}đ`;
    return value ? `${value}%` : "";
  };

  const getCouponDescription = (coupon: CouponResponse): string => {
    const parts: string[] = [];
    if (Number(coupon?.minOrderValue || 0) > 0) {
      parts.push(`Đơn tối thiểu ${formatVND(Number(coupon.minOrderValue))}đ`);
    }
    if (coupon?.maxDiscount !== null && coupon?.maxDiscount !== undefined && Number(coupon.maxDiscount) > 0) {
      parts.push(`Giảm tối đa ${formatVND(Number(coupon.maxDiscount))}đ`);
    }
    if (coupon?.expiredAt) {
      parts.push(`HSD: ${String(coupon.expiredAt).slice(0, 10)}`);
    }
    return parts.length ? parts.join(" • ") : "Mã giảm giá khả dụng";
  };

  // Load coupon list for customer
  useEffect(() => {
    let cancelled = false;

    const loadCoupons = async () => {
      setIsLoadingCoupons(true);
      try {
        const data = await couponService.getActiveCouponsForCustomer();
        if (!cancelled) setAvailableCoupons(Array.isArray(data) ? data : []);
      } catch (err: any) {
        console.error("[Checkout] Failed to load coupons:", err);
        const status = err?.response?.status;
        if (status === 401) {
          alert("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để xem mã giảm giá.");
          clearAuthStorage();
          navigate("/login", { replace: true });
          return;
        }
        if (!cancelled) setAvailableCoupons([]);
      } finally {
        if (!cancelled) setIsLoadingCoupons(false);
      }
    };

    loadCoupons();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load loyalty points for customer (depends on franchiseId/customerId)
  useEffect(() => {
    let cancelled = false;

    const loadPoints = async () => {
      const customerIdNum = extractCustomerNumericId();
      const franchiseId = extractFranchiseId();

      if (!customerIdNum || !franchiseId) {
        return;
      }

      setIsLoadingPoints(true);
      try {
        const result = await pointsBalanceService.getPointsBalance(customerIdNum, franchiseId);
        if (!cancelled) {
          const points = Number(result?.currentPoints ?? 0);
          setLoyaltyPoints(points);
          setLoyaltyPointsToUse((prev) => Math.min(prev, points));
          setLoyaltyTierName(String(result?.tier?.tierName ?? ""));
        }
      } catch (err: any) {
        console.error("[Checkout] Failed to load points balance:", err);
        const status = err?.response?.status;
        if (status === 401) {
          alert("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để xem điểm thưởng.");
          clearAuthStorage();
          navigate("/login", { replace: true });
          return;
        }
        if (!cancelled) {
          setLoyaltyPoints(0);
          setLoyaltyTierName("");
        }
      } finally {
        if (!cancelled) setIsLoadingPoints(false);
      }
    };

    loadPoints();
    return () => {
      cancelled = true;
    };
  }, [invoice?.franchiseId, invoice?.customerId, user]);

  const vndPerPoint = 250;

  const formatVND = (amount: number) => amount.toLocaleString("vi-VN");

  // Early return nếu thực sự chưa authenticated
  if (shouldShowLoginPrompt) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900">
            Vui lòng đăng nhập để thanh toán
          </h2>
          <button
            onClick={() => navigate("/login")}
            className="mt-4 px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
          >
            Đăng nhập
          </button>
        </div>
      </div>
    );
  }

  // Get cart/invoice data and calculate totals
  const cartItems = invoice?.items || [];
  const subtotal = invoice?.subtotal || 0;
  const couponDiscount = invoice?.discountAmount || 0;
  const loyaltyDiscount = invoice?.pointsDiscount || 0;
  const estimatedTax = invoice?.taxAmount || 0;
  const totalAmount = invoice?.totalAmount || 0;

  // Initialize invoice on mount
  useEffect(() => {
    const initializeInvoice = async () => {
      // Use memoized userId or try fallback only if needed
      let effectiveUserId = userId;

      if (!effectiveUserId && hasValidToken) {
        // Try to get user ID from stored user data as fallback
        const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user');
        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser);
            effectiveUserId = parsed.id || parsed.userId || parsed.staffId;
            if (process.env.NODE_ENV === 'development') {
              console.log("[Checkout] Using fallback user ID:", effectiveUserId);
            }
          } catch (e) {
            console.error("[Checkout] Failed to parse stored user:", e);
          }
        }
      }

      if (!effectiveUserId) {
        console.error("[Checkout] No user ID available, cannot initialize invoice");
        alert("Không thể xác định thông tin người dùng. Vui lòng đăng nhập lại.");
        navigate("/login", { replace: true });
        return;
      }

      try {
        setIsLoading(true);

        const navState = (location.state || {}) as any;

        // 1) If we have invoiceId from navigation state, load it
        const existingInvoiceId = navState?.invoiceId;
        if (existingInvoiceId && typeof existingInvoiceId === "string") {
          if (process.env.NODE_ENV === 'development') {
            console.log("[Checkout] Loading existing invoice:", existingInvoiceId);
          }
          const data = await invoiceService.getInvoice(existingInvoiceId);
          setInvoice(data);
          setInvoiceId(existingInvoiceId);
          return;
        }

        // 2) "Buy now" mode: add item to cart first, then create invoice from cart
        if (navState?.checkoutMode === "buy_now" && navState?.buyNowItem) {
          if (process.env.NODE_ENV === 'development') {
            console.log("[Checkout] Buy-now mode: adding item to cart first", navState.buyNowItem);
          }
          setIsCreatingInvoice(true);

          // Step 1: Add the buy-now item to cart
          const buyItem = navState.buyNowItem;
          try {
            await CartService.addToCart({
              customerId: effectiveUserId,
              productId: buyItem.productId,
              variantId: buyItem.variantId || buyItem.productVariantId,
              quantity: buyItem.quantity ?? buyItem.qty ?? 1,
            });
            if (process.env.NODE_ENV === 'development') {
              console.log("[Checkout] Buy-now item added to cart successfully");
            }
          } catch (addErr: any) {
            console.error("[Checkout] Failed to add buy-now item to cart:", addErr);
            // If item already in cart or other non-fatal error, try to proceed
            if (addErr?.response?.status !== 400 && addErr?.response?.status !== 409) {
              throw addErr;
            }
            console.warn("[Checkout] Proceeding despite add-to-cart error (item may already exist)");
          }

          // Step 2: Create invoice from cart
          const newInvoice = await invoiceService.createInvoice({
            customerId: effectiveUserId,
          });
          setInvoice(newInvoice);
          setInvoiceId(newInvoice.id);
          setIsCreatingInvoice(false);
          return;
        }

        // 3) Cart mode: only create invoice from cart when user came from cart page
        const cameFromCart = !!(navState?.checkoutMode === "cart" || navState?.fromCart || navState?.fromApi);
        if (!cameFromCart) {
          alert("Vui lòng vào giỏ hàng và nhấn Thanh toán, hoặc dùng chức năng Đặt ngay để thanh toán 1 sản phẩm.");
          navigate("/cart", { replace: true });
          return;
        }

        if (process.env.NODE_ENV === 'development') {
          console.log("[Checkout] Creating cart invoice for customer:", effectiveUserId);
        }
        setIsCreatingInvoice(true);
        const newInvoice = await invoiceService.createInvoice({
          customerId: effectiveUserId,
        });
        setInvoice(newInvoice);
        setInvoiceId(newInvoice.id);
        setIsCreatingInvoice(false);
        
      } catch (error: any) {
        console.error("Error initializing invoice:", error);

        // Check if it's a 401 error
        if (error?.response?.status === 401 || error?.status === 401) {
          console.error("[Checkout] 401 Unauthorized - token may be invalid or expired");
          alert("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
          // Use centralized clearAuthStorage
          clearAuthStorage();
          navigate("/login", { replace: true });
          return;
        }

        const serverMessage =
          error?.response?.data?.message ||
          error?.response?.data?.error ||
          (typeof error?.response?.data === "string" ? error.response.data : null);

        // For other errors, redirect back to cart
        alert(
          serverMessage
            ? `Không thể tải thông tin hóa đơn. Lỗi: ${serverMessage}`
            : "Không thể tải thông tin hóa đơn. Vui lòng thử lại."
        );
        navigate("/cart", { replace: true });
      } finally {
        setIsLoading(false);
      }
    };

    initializeInvoice();
  }, [userId, hasValidToken, location.state, navigate]);

  useEffect(() => {
    if (!invoice?.items?.length) return;

    const cachedMap = readProductCatalogMap();

    const mergeNamesIntoInvoice = (nameMap: Record<string, string>) => {
      setInvoice((prev) => {
        if (!prev?.items?.length) return prev;
        let changed = false;
        const nextItems = prev.items.map((it: any) => {
          if (it?.productName) return it;
          const resolved = nameMap[String(it?.productId ?? "")];
          if (!resolved) return it;
          changed = true;
          return { ...it, productName: resolved };
        });
        return changed ? { ...prev, items: nextItems } : prev;
      });
    };

    // Apply cached names immediately
    if (Object.keys(cachedMap).length) {
      setProductNameById((prev) => ({ ...cachedMap, ...prev }));
      mergeNamesIntoInvoice({ ...cachedMap, ...productNameByIdRef.current });
    }

    const currentMap = { ...cachedMap, ...productNameByIdRef.current };
    const missingIds = Array.from(
      new Set(
        (invoice.items as any[])
          .filter((it) => !it?.productName)
          .map((it) => String(it?.productId ?? ""))
          .filter(Boolean)
          .filter((id) => !currentMap[id]),
      ),
    );

    if (missingIds.length === 0) return;

    let cancelled = false;

    (async () => {
      const results = await Promise.allSettled(
        missingIds.map((id) => getProductById(String(id))),
      );

      const fetched: Record<string, string> = {};
      results.forEach((res, idx) => {
        if (res.status === "fulfilled") {
          fetched[missingIds[idx]] = String(res.value?.name ?? "");
        }
      });

      // Remove empty names
      Object.keys(fetched).forEach((id) => {
        if (!fetched[id]) delete fetched[id];
      });

      if (cancelled) return;
      if (Object.keys(fetched).length === 0) return;

      setProductNameById((prev) => ({ ...prev, ...fetched }));
      mergeNamesIntoInvoice({ ...currentMap, ...fetched });
      writeProductCatalogMap({ ...currentMap, ...fetched });
    })();

    return () => {
      cancelled = true;
    };
  }, [invoice?.items]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setShowCouponDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePlaceOrder = async () => {
    if (!invoiceId) return;

    setIsOrdering(true);
    try {
      // Ensure invoice is checked out (backend creates transaction against invoiceId)
      await invoiceService.checkout({ invoiceId });

      const amount = Number(invoice?.totalAmount ?? 0);
      if (!amount || Number.isNaN(amount) || amount <= 0) {
        throw new Error(`Invalid amount for MoMo payment: ${amount}`);
      }

      const momo = await MomoService.createMomoPayment({
        orderId: String(invoiceId),
        amount,
      });

      const payUrl = momo?.payUrl;
      if (payUrl) {
        window.location.href = payUrl;
        return;
      }

      // If backend returns QR only, at least show a clear message instead of navigating to a missing route.
      throw new Error("MoMo did not return payUrl");
    } catch (error) {
      console.error("Lỗi thanh toán chuyển khoản (MoMo):", error);
      alert("Không thể tạo thanh toán MoMo. Vui lòng thử lại.");
      setIsOrdering(false);
    }
  };

  const handleCashPayment = async () => {
    if (!invoiceId) return;

    // If invoice already paid, just go to success page
    if (invoice?.status === "PAID") {
      navigate("/payment-success", {
        state: {
          invoiceId,
          orderNumber: invoice?.code || invoiceId,
          total: invoice?.totalAmount ?? 0,
          orderedAt: invoice?.paidAt || invoice?.updatedAt || invoice?.createdAt || new Date().toISOString(),
          paymentMethod: "Cash",
        },
      });
      return;
    }

    setIsCashOrdering(true);
    try {
      // Checkout the invoice
      await invoiceService.checkout({ invoiceId });

      // Redirect immediately. PaymentSuccess will fetch invoice details.
      navigate("/payment-success", {
        state: {
          invoiceId,
          orderNumber: invoice?.code || invoiceId,
          total: invoice?.totalAmount ?? 0,
          orderedAt: invoice?.paidAt || invoice?.updatedAt || invoice?.createdAt || new Date().toISOString(),
          paymentMethod: "Cash",
        },
      });
    } catch (error: any) {
      const status = error?.response?.status;
      const message = String(error?.response?.data?.message || error?.message || "");

      // If backend says invoice already paid, treat as success and redirect
      if (status === 400 && message.toLowerCase().includes("already paid")) {
        navigate("/payment-success", {
          state: {
            invoiceId,
            orderNumber: invoice?.code || invoiceId,
            total: invoice?.totalAmount ?? 0,
            orderedAt: invoice?.paidAt || invoice?.updatedAt || invoice?.createdAt || new Date().toISOString(),
            paymentMethod: "Cash",
          },
        });
        return;
      }

      console.error("Lỗi thanh toán tiền mặt:", error);
      setIsCashOrdering(false);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim() || !invoiceId) return;

    try {
      // Find the coupon to get discount percent
      const selectedCoupon = availableCoupons.find((c) => c.code === couponCode);

      if (selectedCoupon && Number(selectedCoupon.minOrderValue || 0) > 0 && subtotal < Number(selectedCoupon.minOrderValue)) {
        alert(`Đơn hàng chưa đạt tối thiểu ${formatVND(Number(selectedCoupon.minOrderValue))}đ để dùng mã này.`);
        return;
      }

      const type = String(selectedCoupon?.discountType || "").toUpperCase();
      const value = Number(selectedCoupon?.discountValue || 0);
      const discountPercent = selectedCoupon
        ? type.includes("PERCENT")
          ? value / 100
          : type.includes("FIX")
            ? subtotal > 0
              ? Math.min(value / subtotal, 1)
              : 0
            : value / 100
        : 0.1; // fallback

      await invoiceService.applyCoupon({
        invoiceId,
        couponCode,
        discountPercent,
      });

      // Reload invoice
      const updated = await invoiceService.getInvoice(invoiceId);
      setInvoice(updated);

      setAppliedCoupon(couponCode);
      setCouponCode("");
    } catch (error) {
      console.error("Lỗi áp dụng mã giảm giá:", error);
    }
  };

  const handleTogglePoints = async (checked: boolean) => {
    if (!invoiceId) return;

    if (checked && loyaltyPointsToUse > 0) {
      try {
        await invoiceService.applyPoints({
          invoiceId,
          points: loyaltyPointsToUse,
        });

        const updated = await invoiceService.getInvoice(invoiceId);
        setInvoice(updated);
        setUsePoints(true);
      } catch (error) {
        console.error("Lỗi áp dụng điểm thưởng:", error);
      }
    } else {
      setUsePoints(false);
    }
  };

  const handleSelectCoupon = (code: string) => {
    setCouponCode(code);
    setShowCouponDropdown(false);
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 antialiased">
      {/* ── Main ── */}
      <main className="flex w-full flex-1 flex-col px-10 py-10">
        {/* Breadcrumb */}
        {/* <div className="flex items-center gap-2 mb-8">
          <a className="text-slate-500 text-sm font-medium hover:text-primary" href="#">Trang chủ</a>
          <span className="material-symbols-outlined text-sm text-slate-400">chevron_right</span>
          <a className="text-slate-500 text-sm font-medium hover:text-primary" href="#">Giỏ hàng</a>
          <span className="material-symbols-outlined text-sm text-slate-400">chevron_right</span>
          <span className="text-slate-900 dark:text-white text-sm font-semibold">Thanh toán</span>
        </div> */}

        <div className="flex flex-col lg:flex-row gap-10 items-start">
          {/* ── Left column ── */}
          <div className="flex-1 w-full">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Đơn Hàng
              </h1>
              {/* <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full uppercase tracking-wider">
                Mã đơn hàng: #SHP-8291
              </span> */}
            </div>

            {/* Items table */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">
                  shopping_bag
                </span>
                <h2 className="text-lg font-bold">Kiểm Tra Sản Phẩm</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800/50">
                    <tr>
                      <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500 tracking-wider">
                        Sản Phẩm
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500 tracking-wider text-center">
                        Số Lượng
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500 tracking-wider text-right">
                        Đơn Giá
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500 tracking-wider text-right">
                        Thành Tiền
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {isLoading || isCreatingInvoice ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-6 py-10 text-center text-slate-400"
                        >
                          <svg
                            className="w-6 h-6 animate-spin mx-auto"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v8H4z"
                            />
                          </svg>
                          {isCreatingInvoice
                            ? "Đang tạo hóa đơn từ giỏ hàng..."
                            : "Đang tải..."}
                        </td>
                      </tr>
                    ) : cartItems.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-6 py-10 text-center text-slate-400"
                        >
                          Không có sản phẩm nào trong hóa đơn
                        </td>
                      </tr>
                    ) : (
                      cartItems.map((item, index) => (
                        <tr key={item.id || index}>
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-4">
                              <div className="size-16 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0 flex items-center justify-center">
                                <span className="material-symbols-outlined text-gray-400">
                                  inventory_2
                                </span>
                              </div>
                              <div>
                                <p className="font-bold text-slate-900 dark:text-slate-100">
                                  Sản phẩm: {item.productName || productNameById[String(item.productId)] || "Chưa có tên sản phẩm"}
                                </p>
                                <p className="text-sm text-slate-500">
                                  ID: {item.productId}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-5 text-center text-slate-600 dark:text-slate-400">
                            {item.quantity}
                          </td>
                          <td className="px-6 py-5 text-right font-medium text-slate-600 dark:text-slate-400">
                            {formatVND(item.price)}
                          </td>
                          <td className="px-6 py-5 text-right font-bold text-slate-900 dark:text-slate-100">
                            {formatVND(
                              item.total || item.price * item.quantity,
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Loyalty banner */}
            <div className="mt-8 p-6 rounded-xl bg-primary/10 border border-primary/20 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="bg-primary/20 p-3 rounded-full text-primary">
                  <span className="material-symbols-outlined">
                    military_tech
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">
                    Ưu Đãi Hội Viên
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Bạn đang ở hạng {loyaltyTierName || "Hội viên"}. Dùng điểm thưởng để tiết kiệm ngay.
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-2xl font-black text-slate-900 dark:text-white">
                  {loyaltyPoints.toLocaleString()}
                </span>
                <span className="text-xs font-bold text-primary uppercase">
                  Điểm Khả Dụng
                </span>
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
                {/* Coupon Code */}
                <div className="space-y-3" ref={dropdownRef}>
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                    Mã Giảm Giá
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleApplyCoupon()
                        }
                        placeholder="Nhập mã giảm giá"
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 px-3 py-2 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCouponDropdown((prev) => !prev)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
                        style={{
                          background: "none",
                          border: "none",
                          padding: 0,
                          lineHeight: 0,
                          boxShadow: "none",
                        }}
                        title="Xem danh sách mã giảm giá"
                      >
                        <span className="material-symbols-outlined text-base leading-none">
                          {showCouponDropdown ? "expand_less" : "expand_more"}
                        </span>
                      </button>

                      {/* Coupon dropdown */}
                      {showCouponDropdown && (
                        <div className="absolute z-50 mt-1 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg overflow-hidden">
                          <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700">
                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                              Mã khả dụng
                            </span>
                          </div>
                          <ul>
                            {isLoadingCoupons ? (
                              <li className="px-3 py-3 text-sm text-slate-500">
                                Đang tải mã giảm giá...
                              </li>
                            ) : availableCoupons.length === 0 ? (
                              <li className="px-3 py-3 text-sm text-slate-500">
                                Không có mã giảm giá khả dụng.
                              </li>
                            ) : (
                              availableCoupons.map((coupon) => (
                                <li key={coupon.code}>
                                  <button
                                    type="button"
                                    onClick={() => handleSelectCoupon(coupon.code)}
                                    className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors border-0 bg-transparent"
                                  >
                                    <div className="text-left">
                                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                        {coupon.code}
                                      </div>
                                      <div className="text-xs text-slate-500">
                                        {getCouponDescription(coupon)}
                                      </div>
                                    </div>
                                    <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                                      -{getCouponDiscountLabel(coupon)}
                                    </span>
                                  </button>
                                </li>
                              ))
                            )}
                          </ul>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={handleApplyCoupon}
                      className="px-4 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-bold rounded-lg hover:bg-slate-700 dark:hover:bg-white transition-colors whitespace-nowrap border-0"
                    >
                      Áp dụng
                    </button>
                  </div>
                  {appliedCoupon && (
                    <div className="flex items-center gap-1.5 text-xs text-primary font-medium">
                      <span className="material-symbols-outlined text-sm">
                        verified
                      </span>
                      <span>{appliedCoupon} đã áp dụng!</span>
                    </div>
                  )}
                </div>

                <hr className="border-slate-100 dark:border-slate-800" />

                {/* Loyalty Points */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-xl">
                        stars
                      </span>
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                        Đổi Điểm Thưởng
                      </span>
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
                      onChange={(e) =>
                        setLoyaltyPointsToUse(Number(e.target.value))
                      }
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
                      Dùng {formatVND(loyaltyPointsToUse * vndPerPoint)} giảm từ
                      điểm thưởng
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
                  {appliedCoupon && couponDiscount > 0 && (
                    <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                      <span>Giảm giá (Mã {appliedCoupon})</span>
                      <span className="text-red-500 font-medium">
                        -{formatVND(couponDiscount)}
                      </span>
                    </div>
                  )}
                  {usePoints && (
                    <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                      <span>Giảm từ điểm thưởng</span>
                      <span className="text-red-500 font-medium">
                        -{formatVND(loyaltyDiscount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                    <span>Thuế ước tính</span>
                    <span>{formatVND(estimatedTax)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                    <span>Vận chuyển</span>
                    <span className="text-primary font-bold uppercase text-[10px]">
                      Miễn phí
                    </span>
                  </div>
                  <div className="pt-4 mt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between items-end">
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">
                        Tổng Thanh Toán
                      </p>
                      <p className="text-3xl font-black text-slate-900 dark:text-white">
                        {formatVND(totalAmount)}
                      </p>
                    </div>
                    {couponDiscount + loyaltyDiscount > 0 && (
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-primary uppercase">
                          Bạn tiết kiệm được{" "}
                          {formatVND(couponDiscount + loyaltyDiscount)}!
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
                      disabled={isCashOrdering || isOrdering}
                      className="w-full flex items-center justify-center gap-2 py-4 bg-[#0df259] text-slate-900 font-black rounded-xl hover:shadow-[0_0_20px_rgba(13,242,89,0.3)] transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed border-0"
                    >
                      {isCashOrdering ? (
                        <>
                          <svg
                            className="w-5 h-5 animate-spin"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v8H4z"
                            />
                          </svg>
                          <span>Đang xử lý...</span>
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined">
                            payments
                          </span>
                          Thanh toán tiền mặt
                        </>
                      )}
                    </button>
                    <button
                      onClick={handlePlaceOrder}
                      disabled={isOrdering || isCashOrdering}
                      className="w-full flex items-center justify-center gap-2 py-4 bg-[#0df259] text-slate-900 font-black rounded-xl hover:shadow-[0_0_20px_rgba(13,242,89,0.3)] transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed border-0"
                    >
                      {isOrdering ? (
                        <>
                          <svg
                            className="w-5 h-5 animate-spin"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v8H4z"
                            />
                          </svg>
                          <span>Đang xử lý...</span>
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined">
                            account_balance
                          </span>
                          Thanh toán chuyển khoản
                        </>
                      )}
                    </button>
                  </div>
                  <div className="flex items-center justify-center gap-4 grayscale opacity-50">
                    <span className="material-symbols-outlined text-2xl">
                      credit_card
                    </span>
                    <span className="material-symbols-outlined text-2xl">
                      account_balance_wallet
                    </span>
                    <span className="material-symbols-outlined text-2xl">
                      payments
                    </span>
                  </div>
                  <p className="text-[10px] text-center text-slate-400 font-medium">
                    Khi đặt hàng, bạn đồng ý với{" "}
                    <a className="underline" href="#">
                      Điều khoản dịch vụ
                    </a>{" "}
                    và{" "}
                    <a className="underline" href="#">
                      Chính sách bảo mật
                    </a>{" "}
                    của chúng tôi. Thanh toán được mã hoá SSL 256-bit.
                  </p>
                </div>
              </div>
            </div>

            {/* Trust badges */}
            <div className="mt-4 flex items-center justify-center gap-6 px-4">
              <div className="flex items-center gap-1.5 text-slate-400">
                <span className="material-symbols-outlined text-lg">
                  verified_user
                </span>
                <span className="text-[10px] font-bold uppercase">
                  Thanh Toán Bảo Mật
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <span className="material-symbols-outlined text-lg">
                  local_shipping
                </span>
                <span className="text-[10px] font-bold uppercase">
                  Giao Hàng Nhanh
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <span className="material-symbols-outlined text-lg">
                  assignment_return
                </span>
                <span className="text-[10px] font-bold uppercase">
                  Đổi Trả Dễ Dàng
                </span>
              </div>
            </div>
          </aside>
        </div>

        {/* Floating back button (bottom-left) */}
        <button
          type="button"
          onClick={() => navigate("/customer")}
          className="fixed bottom-6 left-4 sm:left-8 inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-md backdrop-blur hover:bg-slate-50 dark:hover:bg-slate-800/70 transition z-20"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          Quay về trang chủ
        </button>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-10 py-6 mt-auto">
        <div className="mx-auto max-w-screen-2xl flex flex-col md:flex-row items-center justify-between gap-4 text-slate-500 text-xs">
          <div className="flex items-center gap-4">
            <span>© 2024 ShopEase Inc. Bảo lưu mọi quyền.</span>
            <a className="hover:text-primary" href="#">
              Hỗ trợ
            </a>
            <a className="hover:text-primary" href="#">
              Theo dõi đơn hàng
            </a>
          </div>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">shield</span>
              An toàn &amp; Bảo mật
            </span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">
                language
              </span>
              Tiếng Việt
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Checkout;
