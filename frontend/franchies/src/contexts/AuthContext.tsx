// src/context/AuthContext.tsx
import React, { createContext, useContext, useState, ReactNode } from 'react';

// Định nghĩa kiểu dữ liệu cho User
interface User {
  id: string | number;
  username: string;
  role: string;
  email?: string;
  // Thêm các field khác tuỳ thuộc vào backend của bạn
}

// Định nghĩa kiểu dữ liệu cho Context
interface AuthContextType {
  user: User | null;
  currentUser: User | null; // Cung cấp cả currentUser vì một số file đang gọi tên này
  login: (userData: User, token: string) => void;
  logout: () => void;
}

// Khởi tạo Context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // Mock data tạm thời để bạn test UI (sau này thay bằng logic check localStorage/sessionStorage)
  const mockUser: User = {
    id: 1,
    username: 'admin_user',
    role: 'ADMIN',
    email: 'admin@fpt.com'
  };

  const [user, setUser] = useState<User | null>(mockUser);

  const login = (userData: User, token: string) => {
    setUser(userData);
    localStorage.setItem('token', token);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, currentUser: user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook để sử dụng AuthContext dễ dàng hơn
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};