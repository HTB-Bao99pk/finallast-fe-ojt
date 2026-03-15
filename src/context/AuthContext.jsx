import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);

    const login = (role) => {
        setUser({
            username: role === 'ADMIN' ? 'admin_super' : role === 'MANAGER' ? 'manager_user' : 'supplier_test',
            role: role, // 'ADMIN' | 'MANAGER' | 'SUPPLIER' | 'STAFF'
        });
    };

    const logout = () => {
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}
