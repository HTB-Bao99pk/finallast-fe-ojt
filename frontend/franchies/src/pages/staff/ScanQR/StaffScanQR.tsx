import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { checkRedemption } from "../../../services/RedemptionService";
import type { QRCheckResponse } from "../../../types/Redemption";
import "./StaffScanQR.css";

type OrderInfo = {
  orderCode: string
  rewardName: string
  points: number
}

type PopupState = {
  show: boolean
  type: "success" | "error" | ""
  message: string
  order: OrderInfo | null
}

export default function StaffScanQR() {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  /* MOCK STAFF */
  const staff = {
    name: "Sarah Jenkins",
    role: "Barista",
    avatar: "https://i.pravatar.cc/100?img=5"
  };

  /* MOCK CUSTOMER */
  const mockCustomer = {
    name: "Michael Chen"
  };

  const [manualCode, setManualCode] = useState("");

  const [popup, setPopup] = useState<PopupState>({
    show: false,
    type: "",
    message: "",
    order: null
  });

  /* VERIFY FUNCTION (scan + manual dùng chung) */

  const verifyCode = async (code: string) => {

    try {

      const result: QRCheckResponse = await checkRedemption(code);

      if (!result.valid) {
        setPopup({
          show: true,
          type: "error",
          message: result.message,
          order: null
        });
        return;
      }

      setPopup({
        show: true,
        type: "success",
        message: result.message,
        order: {
          orderCode: result.redemptionCode,
          rewardName: result.rewardName,
          points: result.redemptionPoints
        }
      });

    } catch (error) {

      console.error(error);

      setPopup({
        show: true,
        type: "error",
        message: "Không thể kiểm tra QR",
        order: null
      });

    }

  };

  /* CAMERA SCANNER */

  useEffect(() => {
    let disposed = false;

    const initTimer = window.setTimeout(async () => {
      if (disposed) return;

      const readerElement = document.getElementById("reader");
      if (!readerElement) return;

      // Always tear down any stale scanner instance before creating a new one.
      if (scannerRef.current) {
        await scannerRef.current.clear().catch(() => {});
        scannerRef.current = null;
      }

      // Reset scanner container to avoid duplicated layers after hot reload/strict re-mount.
      readerElement.innerHTML = "";

      const scanner = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: { width: 280, height: 280 } },
        false
      );

      scannerRef.current = scanner;

      scanner.render(
        async (decodedText) => {
          const code = decodedText.replace("REDEEM:", "");
          verifyCode(code);
        },
        () => {}
      );
    }, 0);

    return () => {
      disposed = true;
      window.clearTimeout(initTimer);

      const currentScanner = scannerRef.current;
      scannerRef.current = null;
      if (currentScanner) {
        currentScanner.clear().catch(() => {});
      }

      const cleanupReader = document.getElementById("reader");
      if (cleanupReader) {
        cleanupReader.innerHTML = "";
      }
    };

  }, []);

  /* MANUAL VERIFY */

  const handleManualVerify = () => {

    if (!manualCode) return;

    verifyCode(manualCode);

  };

  return (

    <div className="scan-page">

      <div className="main-area">

        {/* HEADER */}

        <div className="topbar">

          <div className="page-title">
            <h1>QR Code Verification Hub</h1>
            <p>Verify customer coupons, rewards, and mobile orders instantly.</p>
          </div>

          <div className="staff-info">
            <img src={staff.avatar} alt="staff" />
            <div>
              <div className="staff-name">{staff.name}</div>
              <div className="staff-role">{staff.role}</div>
            </div>
          </div>

        </div>

        {/* CONTENT */}

        <div className="qr-content">

          {/* SCAN */}

          <div className="scan-card">

            <div className="scan-header">
              <h2>Scan QR Code</h2>
              <span className="live-badge">LIVE CAMERA</span>
            </div>

            <div className="scanner-box">
              <div id="reader"></div>
            </div>

          </div>

          {/* MANUAL */}

          <div className="manual-card">

            <h2>Manual Entry</h2>

            <p>Enter QR Code Manually</p>

            <input
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="e.g. CP-8821-X"
            />

            <button onClick={handleManualVerify}>
              Verify Code
            </button>

          </div>

        </div>

      </div>

      {/* SUCCESS POPUP */}

      {popup.show && popup.type === "success" && popup.order && (

        <div className="popup-overlay">

          <div className="popup-card">

            <div className="popup-icon success">✓</div>

            <h2>Xác nhận thành công!</h2>

            <p>{popup.message}</p>

            <div className="order-box">

              <div className="order-header">
                <span>THÔNG TIN ĐƠN HÀNG:   </span>
                <span className="order-code">
                  #{popup.order.orderCode}
                </span>
              </div>

              <div className="order-row">
                <span>Khách hàng:   </span>
                <span>{mockCustomer.name}</span>
              </div>

              <div className="order-row">
                <span>Sản phẩm:   </span>
                <span>{popup.order.rewardName}</span>
              </div>

              <div className="order-total">
                <span>Tổng cộng:   </span>
                <span className="points">
                  {popup.order.points} Points
                </span>
              </div>

            </div>

            <button
              className="popup-btn success"
              onClick={() => setPopup({ ...popup, show: false })}
            >
              Đóng
            </button>

          </div>

        </div>

      )}

      {/* ERROR POPUP */}

      {popup.show && popup.type === "error" && (

        <div className="popup-overlay">

          <div className="popup-card">

            <div className="popup-icon error">!</div>

            <h2>Mã không hợp lệ!</h2>

            <p>{popup.message}</p>

            <button
              className="popup-btn retry"
              onClick={() => setPopup({ ...popup, show: false })}
            >
              Thử lại
            </button>

          </div>

        </div>

      )}

    </div>

  );

}