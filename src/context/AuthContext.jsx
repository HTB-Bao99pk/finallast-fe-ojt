import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const stored = window.localStorage.getItem('authUser');
            return stored ? JSON.parse(stored) : null;
        } catch {
            return null;
        }
    });

    const persistUser = (nextUser) => {
        setUser(nextUser);
        if (nextUser) {
            window.localStorage.setItem('authUser', JSON.stringify(nextUser));
        } else {
            window.localStorage.removeItem('authUser');
        }
    };

    const login = (payload) => {
        // payload can be a role string (legacy) or an object with more info
        const { role, username, email, id } =
            typeof payload === 'string'
                ? { role: payload }
                : payload;

        const resolvedRole = role?.toUpperCase() || 'GUEST';

        // Generate simple default user metadata for the mock auth flow.
        const resolvedUser = {
            role: resolvedRole,
            username:
                username ||
                (resolvedRole === 'ADMIN'
                    ? 'admin_super'
                    : resolvedRole === 'MANAGER'
                    ? 'manager_user'
                    : resolvedRole === 'SUPPLIER'
                    ? 'supplier_test'
                    : resolvedRole === 'STAFF'
                    ? 'staff_user'
                    : resolvedRole === 'CUSTOMER'
                    ? 'customer_user'
                    : 'guest_user'),
            email: email || '',
            id:
                id ||
                (resolvedRole === 'ADMIN'
                    ? 'ADM-001'
                    : resolvedRole === 'MANAGER'
                    ? 'MNG-001'
                    : resolvedRole === 'SUPPLIER'
                    ? 'SUP-001'
                    : resolvedRole === 'STAFF'
                    ? 'STF-001'
                    : resolvedRole === 'CUSTOMER'
                    ? 'CUS-001'
                    : ''),
        };

        persistUser(resolvedUser);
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
