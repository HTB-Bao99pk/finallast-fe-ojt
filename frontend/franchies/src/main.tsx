import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";

// Import các Provider cần thiết từ nhánh mới
import { AuthProvider } from "./context/AuthContext.tsx";
import { Toaster } from "sonner";

// Giữ lại file CSS quản lý kho của bạn và CSS chung của hệ thống
import "./assets/css/warehouseCss.css";
import "./styles/index.css";

const rootElement = document.getElementById("root");

if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <AuthProvider>
        <App />
        {/* Toaster giúp hiển thị thông báo popup đẹp mắt */}
        <Toaster richColors position="top-right" />
      </AuthProvider>
    </React.StrictMode>
  );
}
