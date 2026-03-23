import { createRoot } from "react-dom/client";
import App from "./App.tsx";

// Import các Provider cần thiết từ nhánh mới
import { AuthProvider } from "./context/AuthContext.tsx";
import { NotificationProvider } from "./context/NotificationContext.tsx";
import { Toaster } from "sonner";

// Giữ lại file CSS quản lý kho của bạn và CSS chung của hệ thống
import "./assets/css/warehouseCss.css";
import "./styles/index.css";

console.log('[main.tsx] App initializing...');

const rootElement = document.getElementById("root");

console.log('[main.tsx] Root element found:', !!rootElement);

if (rootElement) {
  console.log('[main.tsx] Rendering React app...');
  createRoot(rootElement).render(
      <AuthProvider>
        <NotificationProvider>
          <App />
          {/* Toaster giúp hiển thị thông báo popup đẹp mắt */}
          <Toaster richColors position="top-right" />
        </NotificationProvider>
      </AuthProvider>
  );
  console.log('[main.tsx] React rendered successfully');
}
