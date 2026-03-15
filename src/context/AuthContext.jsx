import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);

    const login = (role) => {
        // role comes from login selection: 'admin'|'franchise'|'supplier'|'customer'
        const roleMap = {
            admin: 'ADMIN',
            franchise: 'MANAGER',
            supplier: 'SUPPLIER',
            customer: 'CUSTOMER',
            staff: 'STAFF',
        };
        const normalizedRole = roleMap[role] ?? role.toUpperCase();

        const userIdMap = {
            ADMIN: 'ADMIN-001',
            MANAGER: 'MANAGER-001',
            SUPPLIER: 'SUPPLIER-001',
            STAFF: 'STAFF-001',
            CUSTOMER: 'CUST-001',
        };
        const usernameMap = {
            ADMIN: 'admin_super',
            MANAGER: 'manager_user',
            SUPPLIER: 'supplier_test',
            STAFF: 'staff_user',
            CUSTOMER: 'customer_test',
        };
        setUser({
            id: userIdMap[normalizedRole] || 'USER-000',
            username: usernameMap[normalizedRole] || 'guest',
            role: normalizedRole,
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
